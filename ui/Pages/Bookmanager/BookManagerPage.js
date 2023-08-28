/* eslint-disable react/prop-types */
import React, { useState } from 'react'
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

  const [data, setData] = useState(null)
  const [activeTab, setActiveTab] = useState(DEFAULT_TAB)
  const [fetching, setFetching] = useState(false)

  const [currentPages, setCurrentPages] = useState({
    frontMatter: 1,
    body: 1,
    backMatter: 1,
  })

  const { loading, subscribeToMore, fetchMore } = useQuery(query.GET_BOOK, {
    variables: {
      id: bookId,
      divisionLabel: ['body'],
      skip: 0,
      take: PAGE_SIZE,
    },
    fetchPolicy: 'network-only',
    onCompleted: initData => {
      setData(initData)
    },
  })

  if (loading || fetching) return <Spinner label="Loading data..." pageLoader />

  const handleTabChange = async selectedTab => {
    setFetching(true)
    setActiveTab(selectedTab)

    const { data: fetchMoreData } = await fetchMore({
      variables: {
        id: bookId,
        divisionLabel: [selectedTab],
        skip: PAGE_SIZE * (currentPages[selectedTab] - 1),
        take: PAGE_SIZE,
      },
    })

    setData(fetchMoreData)
    setFetching(false)
  }

  const handlePageChange = async page => {
    setFetching(true)

    const { currentPage } = page

    setCurrentPages({ ...currentPages, [activeTab]: currentPage })

    const { data: fetchMoreData } = await fetchMore({
      variables: {
        id: bookId,
        divisionLabel: [activeTab],
        skip: PAGE_SIZE * (currentPage - 1),
        take: PAGE_SIZE,
      },
    })

    setData(fetchMoreData)
    setFetching(false)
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
        onTabChange={handleTabChange}
        pageSize={PAGE_SIZE}
        setCurrentPages={setCurrentPages}
        subscribeToMore={subscribeToMore}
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
