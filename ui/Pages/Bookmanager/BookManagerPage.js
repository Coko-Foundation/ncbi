/* eslint-disable react/prop-types */
import React, { useEffect, useState } from 'react'
import { useLazyQuery, useQuery, useMutation } from '@apollo/client'

import query from './graphql'
import { Notification, Spinner } from '../../components'
import BookChapterProccessed from './Book/BookChapterProccessed'
import WholeBookPage from './BookComponent/asWholeBook/BookComponent.page'

const {
  GET_BOOK,
  SEARCH_BOOK_COMPONENTS,
  MOVE_ABOVE,
  MOVE_BELOW,
  MOVE_INSIDE,
} = query

const BookManagerPage = ({
  history,
  match: {
    params: { bookId, organizationId },
  },
}) => {
  const PAGE_SIZE = 100
  const DEFAULT_TAB = 'body'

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

  const { data, loading, subscribeToMore, fetchMore, refetch } = useQuery(
    GET_BOOK,
    {
      variables: {
        id: bookId,
        divisionLabel: DEFAULT_TAB,
        skip,
        take: PAGE_SIZE,
      },
      //   fetchPolicy: 'network-only',
      //   notifyOnNetworkStatusChange: true,
      onCompleted: initData => {
        setTotalRecords(parseInt(initData.getBook.metadata.total, 10))

        return initData
      },
      // skip: data !== null,
    },
  )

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
        if (bc.parts.length) {
          bc.parts.map(p =>
            parsedData.push({ ...bc, parentId: p.id, parentTitle: p.title }),
          )
        } else {
          parsedData.push({ ...bc, parentId: null, parentTitle: null })
        }
      })

      setSearchMoveComponentsData(parsedData)
    },
  })

  const moveMutationOptions = {
    refetchQueries: [
      {
        query: GET_BOOK,
        variables: {
          id: bookId,
          divisionLabel: activeTab,
          skip,
          take: PAGE_SIZE,
        },
      },
    ],
  }

  const [moveAbove, { loading: moveAboveLoading }] = useMutation(
    MOVE_ABOVE,
    moveMutationOptions,
  )

  const [moveBelow, { loading: moveBelowLoading }] = useMutation(
    MOVE_BELOW,
    moveMutationOptions,
  )

  const [moveInside, { loading: moveInsideLoading }] = useMutation(
    MOVE_INSIDE,
    moveMutationOptions,
  )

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

  if (loading) return <Spinner label="Loading data..." pageLoader />

  const handleTabChange = async selectedTab => {
    setActiveTab(selectedTab)

    const skipComps = PAGE_SIZE * (currentPages[selectedTab] - 1)

    const { data: fetchMoreData } = await fetchMore({
      variables: {
        id: bookId,
        divisionLabel: selectedTab,
        skip: skipComps,
        take: PAGE_SIZE,
      },
    })

    setSkip(skipComps)
    setTotalRecords(parseInt(fetchMoreData.getBook.metadata.total, 10))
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

      const { data: fetchMoreData } = await fetchMore({
        variables: {
          id: bookId,
          divisionLabel: activeTab,
          skip: PAGE_SIZE * (currentPage - 1),
          take: PAGE_SIZE,
        },
      })

      setSkip(skipComps)
      setTotalRecords(parseInt(fetchMoreData.getBook.metadata.total, 10))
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

  const handleReorder = (
    dragId,
    dropId,
    actionType,
    divisionId,
    partId = null,
  ) => {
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
          //   partId,
          //   divisionId,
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
        field: 'title',
        operator: {
          contains: searchTerm,
        },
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

    searchMoveComponents({
      variables: {
        input: {
          search: {
            criteria,
          },
        },
      },
    })
  }

  const chapterIndependently =
    data?.getBook.results.settings.chapterIndependently

  // having parts means that dnd needs to be on, since parts are always draggable
  const canDragAndDrop =
    activeTab === 'frontMatter' ||
    activeTab === 'backMatter' ||
    data?.getBook?.results?.settings?.toc?.order_chapters_by === 'manual' ||
    data?.getBook?.results?.settings?.toc?.group_chapters_in_parts

  if (chapterIndependently)
    return (
      <BookChapterProccessed
        activeTab={activeTab}
        appliedSearchQueryParams={appliedSearchQueryParams}
        canDragAndDrop={canDragAndDrop}
        currentPages={currentPages}
        data={data}
        fetchMore={fetchMore}
        loadingSearchResults={loadingSearchResults || changingSearchPage}
        moveLoading={moveAboveLoading || moveBelowLoading || moveInsideLoading}
        onAfterSearchAction={handleAfterSearchAction}
        onMoveSearch={handleMoveSearch}
        onPageChange={handlePageChange}
        onReorder={handleReorder}
        onSkipEntriesChange={setSkip}
        onTabChange={handleTabChange}
        pageSize={PAGE_SIZE}
        refetch={refetch}
        searchBookComponents={searchBookComponents}
        searchBookComponentsData={searchBookComponentsData}
        searchMoveComponentsData={searchMoveComponentsData}
        searchMoveComponentsLoading={searchMoveComponentsLoading}
        searchQueryParams={searchQueryParams}
        setAppliedSearchQueryParams={setAppliedSearchQueryParams}
        setSearchCriteria={setSearchCriteria}
        setSearchQueryParams={setSearchQueryParams}
        setShowingSearch={setShowingSearch}
        skipEntries={skip}
        subscribeToMore={subscribeToMore}
        totalRecords={totalRecords}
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
