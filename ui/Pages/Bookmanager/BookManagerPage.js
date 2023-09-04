/* eslint-disable react/prop-types */
import React, { useEffect, useState } from 'react'
import { useQuery } from '@apollo/client'
import query from './graphql'
import { Spinner } from '../../components'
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
  })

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

  useEffect(() => {
    setCurrentPages({ ...currentPages, [activeTab]: skip / PAGE_SIZE + 1 })
  }, [skip])

  useEffect(() => {
    setTotalRecords(parseInt(data?.getBook.metadata.total, 10))
  }, [data])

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

  const chapterIndependently =
    data?.getBook.results.settings.chapterIndependently

  if (chapterIndependently)
    return (
      <BookChapterProccessed
        activeTab={activeTab}
        currentPages={currentPages}
        data={data}
        fetchMore={fetchMore}
        onPageChange={handlePageChange}
        onSkipEntriesChange={setSkip}
        onTabChange={handleTabChange}
        pageSize={PAGE_SIZE}
        refetch={refetch}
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
