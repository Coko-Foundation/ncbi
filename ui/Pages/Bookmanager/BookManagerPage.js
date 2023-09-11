/* eslint-disable react/prop-types */
import React, { useEffect, useState } from 'react'
import { useLazyQuery, useMutation, useQuery } from '@apollo/client'
import query from './graphql'
import { Notification, Spinner } from '../../components'
import BookChapterProccessed from './Book/BookChapterProccessed'
import WholeBookPage from './BookComponent/asWholeBook/BookComponent.page'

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
  const [changingSearchPage, setChangingSearchPage] = useState(false)

  const { data, loading, subscribeToMore, fetchMore, refetch } = useQuery(
    query.GET_BOOK,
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
  ] = useLazyQuery(query.SEARCH_BOOK_COMPONENTS, {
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

  const [moveAboveMutation, { loading: moveAboveLoading }] = useMutation(
    query.MOVE_BOOK_COMPONENTS_ABOVE_PART,
  )

  const [moveBelowMutation, { loading: moveBelowLoading }] = useMutation(
    query.MOVE_BOOK_COMPONENTS_BELOW_PART,
  )

  const [moveInsideMutation, { loading: moveInsideLoading }] = useMutation(
    query.MOVE_BOOK_COMPONENTS_INSIDE_PART,
  )

  const [
    searchMoveComponents,
    { data: searchMoveComponentsData, loading: searchMoveComponentsLoading },
  ] = useLazyQuery(query.SEARCH_BOOK_COMPONENTS, {
    fetchPolicy: 'no-cache',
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

  const handleMoveItems = params => {
    const { action, componentIds, targetId } = params

    let actionFunc

    if (action === 'above') actionFunc = moveAboveMutation
    if (action === 'below') actionFunc = moveBelowMutation
    if (action === 'inside') actionFunc = moveInsideMutation

    return actionFunc({
      variables: {
        input: {
          targetId,
          componentIds,
        },
      },
      refetchQueries: [
        {
          query: query.GET_BOOK,
          variables: {
            id: bookId,
            divisionLabel: activeTab,
            skip,
            take: PAGE_SIZE,
          },
        },
      ],
    }).catch(res => {
      console.error(res)

      Notification({
        message: 'Could not update',
        type: 'danger',
        title: 'Error',
      })
    })
  }

  const handleMoveSearch = ({ searchTerm, repeatChapters }) => {
    const criteria = [
      {
        field: 'bookId',
        operator: {
          eq: bookId,
        },
      },
      {
        field: 'title',
        operator: {
          contains: searchTerm,
        },
      },
    ]

    if (repeatChapters) {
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

  if (chapterIndependently)
    return (
      <BookChapterProccessed
        activeTab={activeTab}
        appliedSearchQueryParams={appliedSearchQueryParams}
        currentPages={currentPages}
        data={data}
        fetchMore={fetchMore}
        loadingSearchResults={loadingSearchResults || changingSearchPage}
        moveLoading={moveAboveLoading || moveBelowLoading || moveInsideLoading}
        onAfterSearchAction={handleAfterSearchAction}
        onMoveAbove={params => handleMoveItems({ ...params, action: 'above' })}
        onMoveBelow={params => handleMoveItems({ ...params, action: 'below' })}
        onMoveInsidePart={params =>
          handleMoveItems({ ...params, action: 'inside' })
        }
        onMoveSearch={handleMoveSearch}
        onPageChange={handlePageChange}
        onSkipEntriesChange={setSkip}
        onTabChange={handleTabChange}
        pageSize={PAGE_SIZE}
        refetch={refetch}
        searchBookComponents={searchBookComponents}
        searchBookComponentsData={searchBookComponentsData}
        searchMoveComponentsData={
          searchMoveComponentsData?.searchBookComponents?.results
        }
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
