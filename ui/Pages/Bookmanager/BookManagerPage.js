/* eslint-disable react/prop-types */
import React, { useEffect, useState, useContext } from 'react'
import {
  useQuery,
  useLazyQuery,
  useMutation,
  useApolloClient,
} from '@apollo/client'

import query from './graphql'
import { Notification, Spinner } from '../../components'
import BookChapterProccessed from './Book/BookChapterProccessed'
import WholeBookPage from './BookComponent/asWholeBook/BookComponent.page'
import useGetCollections from '../../common/useGetCollectionsList'
import {
  transformData,
  formatDateTime,
  gatherKeys,
  flatten,
} from './pageHelpers'
import CurrentUserContext from '../../../app/userContext'

const {
  GET_BOOK,
  GET_DIVISION,
  GET_ORGANIZATION,
  SEARCH_BOOK_COMPONENTS,
  GET_BOOK_COMPONENT_CHILDREN,
  MOVE_ABOVE,
  MOVE_BELOW,
  MOVE_INSIDE,
  SUBMIT_BOOK_COMPONENTS,
  BOOK_COMPONENT_PUBLISH,
  UPDATE_BOOK_COMPONENT_ORDER,
  RECONVERT_FILE,
  REPEAT_BOOK_COMPONENT,
  CONVERT_SUBSCRIPTION,
  OBJECT_UPDATE_SUBSCRIPTION,
  NEW_PART,
} = query

const PAGE_SIZE = 100
const DEFAULT_TAB = 'body'

const allowedStatusesToMove = [
  'loading-preview',
  'loading-errors',
  'preview',
  'conversion-errors',
  'publish-failed',
  'published',
]

const BookManagerPage = ({
  history,
  match: {
    params: { bookId, organizationId },
  },
}) => {
  const client = useApolloClient()
  const { currentUser } = useContext(CurrentUserContext)

  const { auth } = currentUser

  const {
    isSysAdmin,
    isPDF2XMLVendor,
    editorForBook,
    orgAdminForOrganisation,
  } = auth

  const isOrgAdmin = orgAdminForOrganisation.includes(organizationId)
  const isBookEditor = editorForBook.includes(bookId)

  // #region state
  const [activeTab, setActiveTab] = useState(DEFAULT_TAB)
  const [skip, setSkip] = useState(0)
  const [totalRecords, setTotalRecords] = useState(0)

  const [currentPages, setCurrentPages] = useState({
    frontMatter: 1,
    body: 1,
    backMatter: 1,
    search: 1,
  })

  const [searchQueryParams, setSearchQueryParams] = useState({
    filters: [],
    search: '',
    sort: { field: ['updated'], direction: 'desc' },
  })

  const [appliedSearchQueryParams, setAppliedSearchQueryParams] = useState()
  const [searchCriteria, setSearchCriteria] = useState([])
  const [showingSearch, setShowingSearch] = useState(false)
  const [searchBookComponentsData, setSearchBookComponentsData] = useState(null)
  const [searchMoveComponentsData, setSearchMoveComponentsData] = useState(null)
  const [changingSearchPage, setChangingSearchPage] = useState(false)
  // #endregion state

  // #region queries
  const { data, loading, subscribeToMore } = useQuery(GET_BOOK, {
    variables: {
      id: bookId,
    },
  })

  const book = data?.getBook

  const currentDivisionId = book?.divisions.find(d => d.label === activeTab).id

  const {
    data: divisionData,
    loading: loadingDivision,
    fetchMore: fetchMoreDivision,
    refetch,
  } = useQuery(GET_DIVISION, {
    variables: {
      id: currentDivisionId,
      take: PAGE_SIZE,
      skip,
    },
    skip: !currentDivisionId,
    onCompleted: res => {
      setTotalRecords(
        parseInt(res.getDivision.bookComponents.metadata.total, 10),
      )

      return res
    },
  })

  const { data: organizationData, loading: organizationLoading } = useQuery(
    GET_ORGANIZATION,
    {
      variables: { id: organizationId },
    },
  )

  const bookOrganizationId = book?.organisation.id
  const differentOrganizations = organizationId !== bookOrganizationId

  // If the book org is not the org you're in, fetch the book org
  const { data: bookOrganization } = useQuery(GET_ORGANIZATION, {
    variables: { id: bookOrganizationId },
    skip: !book || !differentOrganizations,
  })

  const organization = organizationData?.getOrganisation

  const collectionOptions = useGetCollections({
    organization,
    bookOrganization: bookOrganization?.getOrganisation,
    differentOrganizations,
  })

  const [
    searchBookComponents,
    { loading: loadingSearchResults, fetchMore: searchMore },
  ] = useLazyQuery(SEARCH_BOOK_COMPONENTS, {
    variables: {
      input: searchQueryParams,
    },
    onCompleted: searchData => {
      setShowingSearch(true)
      setCurrentPages({ ...currentPages, search: 1 })
      setSearchBookComponentsData(searchData)
    },
    fetchPolicy: 'no-cache',
  })

  const [
    searchMoveComponents,
    { loading: searchMoveComponentsLoading },
  ] = useLazyQuery(query.SEARCH_BOOK_COMPONENTS, {
    fetchPolicy: 'no-cache',
    onCompleted: rawData => {
      const parsedData = []

      rawData.searchBookComponents.results.forEach(bc => {
        const { id, title, componentType, isDuplicate, parts, division } = bc
        const belongsToParts = parts.length > 0

        const isInDivision = division.bookComponents.results
          .map(r => r.id)
          .includes(bc.id)

        const itemCore = {
          id,
          title,
          componentType,
          isDuplicate,
        }

        if (isInDivision) {
          parsedData.push({
            ...itemCore,
            parentId: null,
            parentTitle: null,
            parentIsBody: true,
          })
        }

        if (belongsToParts) {
          bc.parts.map(p => {
            return parsedData.push({
              ...itemCore,
              parentId: p.id,
              parentTitle: p.title,
              parentIsBody: false,
            })
          })
        }
      })

      setSearchMoveComponentsData(parsedData)
    },
  })

  const [getBookComponentChildren] = useLazyQuery(GET_BOOK_COMPONENT_CHILDREN)
  // #endregion queries

  // #region mutations
  const mutationOptions = {
    refetchQueries: [
      {
        query: GET_DIVISION,
        variables: {
          id: currentDivisionId,
          skip,
          take: PAGE_SIZE,
        },
      },
    ],
  }

  const [moveAbove, { loading: moveAboveLoading }] = useMutation(
    MOVE_ABOVE,
    mutationOptions,
  )

  const [moveBelow, { loading: moveBelowLoading }] = useMutation(
    MOVE_BELOW,
    mutationOptions,
  )

  const [moveInside, { loading: moveInsideLoading }] = useMutation(
    MOVE_INSIDE,
    mutationOptions,
  )

  const [updateBookComponentOrder, { loading: updatingOrder }] = useMutation(
    UPDATE_BOOK_COMPONENT_ORDER,
    mutationOptions,
  )

  const [repeatBookComponent, { loading: loadingRepeat }] = useMutation(
    REPEAT_BOOK_COMPONENT,
    mutationOptions,
  )

  const [submitComponentsFn, { loading: isSubmitting }] = useMutation(
    SUBMIT_BOOK_COMPONENTS,
  )

  const [publishBookComponent, { loading: publishing }] = useMutation(
    BOOK_COMPONENT_PUBLISH,
    mutationOptions,
  )

  const [reconvertBookComponent, { loading: reconvertingBc }] = useMutation(
    RECONVERT_FILE,
    mutationOptions,
  )

  const [addPart, { loading: loadingAddPart }] = useMutation(
    NEW_PART,
    mutationOptions,
  )
  // #endregion mutations

  // #region effect
  useEffect(() => {
    subscribeToMore({
      document: CONVERT_SUBSCRIPTION,
      variables: { bookId },
      updateQuery: (prev, { subscriptionData }) => {
        if (!subscriptionData.data) return prev
        return null
      },
    })

    subscribeToMore({
      document: OBJECT_UPDATE_SUBSCRIPTION,
      variables: { id: bookId },
      updateQuery: (prev, { subscriptionData }) => {
        if (!subscriptionData.data) return prev

        refetch() // refetch division

        client.cache.evict({
          fieldName: SEARCH_BOOK_COMPONENTS.definitions[0].name.value,
        })

        return null
      },
    })
  })

  useEffect(() => {
    setCurrentPages({ ...currentPages, [activeTab]: skip / PAGE_SIZE + 1 })
  }, [skip])

  useEffect(() => {
    setTotalRecords(
      parseInt(
        showingSearch
          ? searchBookComponentsData.searchBookComponents.metadata.total
          : data?.getBook.metadata.total,
        10,
      ),
    )
  }, [data, searchBookComponentsData])

  useEffect(() => {
    if (!showingSearch) {
      setSearchBookComponentsData(null)
    }
  }, [showingSearch])
  // #endregion effect

  // #region handlers
  const handleTabChange = async selectedTab => {
    setActiveTab(selectedTab)

    const divisionId = divisions.find(d => d.label === selectedTab).id
    const skipComps = PAGE_SIZE * (currentPages[selectedTab] - 1)

    const { data: fetchMoreData } = await fetchMoreDivision({
      variables: {
        id: divisionId,
        skip: skipComps,
        take: PAGE_SIZE,
      },
    })

    setSkip(skipComps)

    setTotalRecords(
      parseInt(fetchMoreData.getDivision.bookComponents.metadata.total, 10),
    )
  }

  const handlePageChange = async page => {
    const { currentPage } = page
    const skipComps = PAGE_SIZE * (currentPage - 1)

    if (showingSearch) {
      setChangingSearchPage(true)

      const { data: searchMoreData } = await searchMore({
        variables: {
          input: {
            skip: skipComps,
            take: PAGE_SIZE,
            search: {
              criteria: searchCriteria,
            },
          },
        },
      })

      setCurrentPages({ ...currentPages, search: currentPage })

      setAppliedSearchQueryParams({
        ...appliedSearchQueryParams,
        skip: skipComps,
      })

      setSearchBookComponentsData(searchMoreData)
      setChangingSearchPage(false)
    } else {
      setCurrentPages({ ...currentPages, [activeTab]: currentPage })

      const divisionId = divisions.find(d => d.label === activeTab).id

      const { data: fetchMoreData } = await fetchMoreDivision({
        variables: {
          id: divisionId,
          skip: PAGE_SIZE * (currentPage - 1),
          take: PAGE_SIZE,
        },
      })

      setSkip(skipComps)

      setTotalRecords(
        parseInt(fetchMoreData.getDivision.bookComponents.metadata.total, 10),
      )
    }
  }

  const handleAfterSearchAction = async () => {
    setChangingSearchPage(true)

    const { data: searchMoreData } = await searchMore({
      variables: {
        input: {
          skip: 0,
          take: PAGE_SIZE,
          search: {
            criteria: searchCriteria,
          },
        },
      },
    })

    setCurrentPages({ ...currentPages, search: 1 })

    setAppliedSearchQueryParams({
      ...appliedSearchQueryParams,
      skip: 0,
    })

    setSearchBookComponentsData(searchMoreData)
    setChangingSearchPage(false)
  }

  const handleReorder = (dragId, dropId, actionType, partId = null) => {
    // console.log(`Move ${dragId} ${actionType} ${dropId}`)

    const actionTypeValues = ['above', 'below', 'inside']

    if (!actionType || !actionTypeValues.includes(actionType)) {
      console.error(`Hanlde reorder: Invalid action type "${actionType}"`)
      return null
    }

    const variables = {
      variables: {
        input: {
          componentIds: Array.isArray(dragId) ? dragId : [dragId],
          targetId: dropId,
          ...(actionType !== 'inside' && { partId }),
        },
      },
    }

    let mutationToRun

    if (actionType === 'above') mutationToRun = moveAbove
    if (actionType === 'inside') mutationToRun = moveInside
    if (actionType === 'below') mutationToRun = moveBelow

    return mutationToRun(variables).catch(res => {
      console.error(res)

      Notification({
        message: 'Could not update',
        type: 'danger',
        title: 'Error',
      })
    })
  }

  const handleMoveSearch = ({
    searchTerm,
    divisionId,
    repeatChapters,
    autoSorted,
    selectedRows,
  }) => {
    const criteria = [
      {
        field: 'bookId',
        operator: {
          eq: bookId,
        },
      },
      {
        field: 'divisionId',
        operator: {
          eq: divisionId,
        },
      },
      {
        or: [
          {
            field: 'title',
            operator: {
              containsAny: searchTerm,
            },
          },
          {
            field: 'title',
            operator: {
              contains: searchTerm,
            },
          },
        ],
      },
      {
        field: 'id',
        operator: {
          notin: selectedRows,
        },
      },
    ]

    if (repeatChapters || autoSorted) {
      criteria.push({
        field: 'componentType',
        operator: {
          eq: 'part',
        },
      })
    }

    return searchMoveComponents({
      variables: {
        input: {
          search: {
            criteria,
          },
        },
      },
    })
  }

  const handleSubmit = ids => {
    return submitComponentsFn({
      variables: {
        bookComponents: ids,
      },
    }).catch(e => {
      Notification({
        title: 'Error happened while submitting',
        message: e.message,
        type: 'danger',
      })
    })
  }

  const handlePublish = ids => {
    return publishBookComponent({
      variables: {
        bookComponent: ids,
      },
    }).catch(e => {
      Notification({
        type: 'danger',
        message: e.message || "Can't publish",
        title: 'Error',
      })
    })
  }

  const handleReconvert = ids => {
    return reconvertBookComponent({
      variables: {
        ids,
      },
    })
  }

  const handleRepeat = (id, partIds) => {
    return repeatBookComponent({
      variables: {
        bookId,
        componentId: id,
        partIds,
      },
    }).catch(res => {
      console.error(res)

      Notification({
        message: 'Could not update',
        type: 'danger',
        title: 'Error',
      })
    })
  }

  const handleUpdateOrder = (ids, partId, divisionId) => {
    return updateBookComponentOrder({
      variables: {
        bookId,
        divisionId,
        ids,
        partId,
        index: 0,
      },
    }).catch(res => {
      console.error(res)

      Notification({
        message: 'Could not update',
        type: 'danger',
        title: 'Error',
      })
    })
  }

  const handleSearch = () => {
    const criteria = [
      {
        field: 'bookId',
        operator: { eq: bookId },
      },
    ]

    searchQueryParams.filters.forEach(filter => {
      if (filter.name === 'division') {
        criteria.push({
          field: 'divisionId',
          operator: { eq: filter.value.value },
        })
      } else if (filter.name === 'status') {
        criteria.push({
          field: 'status',
          operator: {
            in: filter.value.map(obj => obj.value),
          },
        })
      } else if (
        filter.value &&
        (filter.name === 'lastUpdated' || filter.name === 'lastPublished')
      ) {
        const [startDate, endDate] = filter.value

        const fieldToQuery =
          filter.name === 'lastUpdated' ? 'updated' : 'publishedDate'

        if (startDate !== null) {
          const formattedStartDate = formatDateTime(startDate, 'start')

          criteria.push({
            field: fieldToQuery,
            operator: { ge: formattedStartDate },
          })
        }

        if (endDate !== null) {
          const formattedEndDate = formatDateTime(endDate, 'end')

          criteria.push({
            field: fieldToQuery,
            operator: { le: formattedEndDate },
          })
        }
      }
    })

    if (searchQueryParams.search) {
      criteria.push({
        field: 'search',
        operator: { containsAny: searchQueryParams.search },
      })
    }

    setSearchCriteria(criteria)
    setAppliedSearchQueryParams(searchQueryParams)

    return searchBookComponents({
      variables: {
        input: {
          skip: 0,
          take: PAGE_SIZE,
          search: {
            criteria,
          },
        },
      },
    })
  }

  const handleLoadNestedData = async node => {
    getBookComponentChildren({
      variables: {
        id: node.bookComponentVersionId,
      },
    })

    // remove when you figure out how to handle loading of a lazy query
    return new Promise(resolve => {
      resolve()
    })
  }

  const handleAddPart = formData => {
    return addPart({
      variables: {
        id: bookId,
        input: formData,
      },
    })
      .then(() => {
        setSkip(0)
      })
      .catch(res => {
        console.error(res)

        Notification({
          message: 'Could not add part',
          type: 'danger',
          title: 'Error',
        })
      })
  }
  // #endregion handlers

  if (loading) return <Spinner label="Loading book..." pageLoader />

  // #region data wrangling
  const settings = book?.settings
  const divisions = book?.divisions
  const metadata = book?.metadata
  const collection = book?.collection
  const workflow = book?.workflow
  const chapterIndependently = settings?.chapterIndependently
  const isOrderedManually = settings?.toc?.order_chapters_by === 'manual'
  const groupChaptersInParts = settings?.toc?.group_chapters_in_parts
  const tocComponent = book?.toc

  const body = book?.divisions.find(d => d.label === 'body')
  const frontMatter = book?.divisions.find(d => d.label === 'frontMatter')
  const backMatter = book?.divisions.find(d => d.label === 'backMatter')

  const divisionsMap = {
    body,
    frontMatter,
    backMatter,
  }

  const bodyDivisionId = body.id

  const chapterProcessedSourceType = collection
    ? !!collection?.metadata?.chapterProcessedSourceType
    : !!metadata?.sourceType

  const showPartContent = settings?.toc.add_body_to_parts

  const canDragAndDrop =
    (isSysAdmin || isOrgAdmin || isBookEditor) &&
    (activeTab === 'frontMatter' ||
      activeTab === 'backMatter' ||
      isOrderedManually ||
      groupChaptersInParts) // having parts means that dnd needs to be on, since parts are always draggable

  const canSelect = isSysAdmin || isOrgAdmin || isBookEditor || isPDF2XMLVendor
  const canAddPart = activeTab === 'body' && groupChaptersInParts

  const division = divisionData?.getDivision
  const divisionBookComponents = division?.bookComponents.results

  const treeData = transformData(
    divisionBookComponents,
    0,
    null,
    book,
    organizationId,
    client,
    false,
  )

  // used for select all functionality
  const treeDataKeyList = gatherKeys(treeData)
  const treeDataFlat = flatten(treeData)

  const search = searchBookComponentsData?.searchBookComponents
  const searchResults = search?.results
  const searchMetadata = search?.metadata

  const searchData = transformData(
    searchResults,
    0,
    null,
    book,
    organizationId,
    client,
    true,
  )

  const searchResultsKeyList = gatherKeys(searchData)
  const searchResultsFlat = flatten(searchData)
  // #endregion data wrangling

  if (chapterIndependently)
    return (
      <BookChapterProccessed
        activeTab={activeTab}
        allowedStatusesToMove={allowedStatusesToMove}
        appliedSearchQueryParams={appliedSearchQueryParams}
        bodyDivisionId={bodyDivisionId}
        canAddPart={canAddPart}
        canDragAndDrop={canDragAndDrop}
        canSelect={canSelect}
        chapterIndependently={chapterIndependently}
        chapterProcessedSourceType={chapterProcessedSourceType}
        collectionOptions={collectionOptions}
        currentPages={currentPages}
        data={data}
        divisions={divisions}
        divisionsMap={divisionsMap}
        // groupChaptersInParts={groupChaptersInParts}
        isSubmitting={isSubmitting}
        loadingAddPart={loadingAddPart}
        loadingDivision={
          loadingDivision || !treeData || !treeDataFlat || !treeDataKeyList
        }
        loadingRepeat={loadingRepeat}
        loadingSearchResults={
          loadingSearchResults ||
          changingSearchPage ||
          !searchMetadata ||
          !searchResults
        }
        moveLoading={moveAboveLoading || moveBelowLoading || moveInsideLoading}
        onAddPart={handleAddPart}
        onAfterSearchAction={handleAfterSearchAction}
        onLoadNestedData={handleLoadNestedData}
        onMoveSearch={handleMoveSearch}
        onPageChange={handlePageChange}
        onPublish={handlePublish}
        onReconvert={handleReconvert}
        onReorder={handleReorder}
        onRepeat={handleRepeat}
        onSearch={handleSearch}
        onSubmit={handleSubmit}
        onTabChange={handleTabChange}
        onUpdateOrder={handleUpdateOrder}
        // organizationData={organizationData}
        organizationLoading={organizationLoading}
        pageSize={PAGE_SIZE}
        publishing={publishing}
        reconvertingBc={reconvertingBc}
        searchMetadata={searchMetadata}
        searchMoveComponentsData={searchMoveComponentsData}
        searchMoveComponentsLoading={searchMoveComponentsLoading}
        searchQueryParams={searchQueryParams}
        searchResults={searchData}
        searchResultsFlat={searchResultsFlat}
        searchResultsKeyList={searchResultsKeyList}
        setAppliedSearchQueryParams={setAppliedSearchQueryParams}
        setSearchQueryParams={setSearchQueryParams}
        setShowingSearch={setShowingSearch}
        showPartContent={showPartContent}
        tocComponent={tocComponent}
        totalRecords={totalRecords}
        treeData={treeData}
        treeDataFlat={treeDataFlat}
        treeDataKeyList={treeDataKeyList}
        updatingOrder={updatingOrder}
        workflow={workflow}
      />
    )

  if (!chapterIndependently) {
    return (
      <WholeBookPage
        history={history}
        match={{ params: { bookId, organizationId } }}
      />
    )
  }

  return <div>unknown workflow</div>
}

export default BookManagerPage
