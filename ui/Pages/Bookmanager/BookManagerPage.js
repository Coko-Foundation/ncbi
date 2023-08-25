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
  const [isChangingPage, setIsChangingPage] = useState(false)

  const [variables, setPageVariables] = useState({
    id: bookId,
    divisionLabel: ['body'],
    skip: 0,
    take: PAGE_SIZE,
  })

  const [currentPages, setCurrentPages] = useState({
    frontMatter: 1,
    body: 1,
    backMatter: 1,
  })

  const { data, loading, subscribeToMore, fetchMore } = useQuery(
    query.GET_BOOK,
    {
      variables,
      fetchPolicy: 'network-only',
    },
  )

  if (loading) return <Spinner label="Loading data..." pageLoader />

  const chapterIndependently =
    data?.getBook.results.settings.chapterIndependently

  if (chapterIndependently)
    return (
      <BookChapterProccessed
        currentPages={currentPages}
        data={data}
        fetchMore={fetchMore}
        isChangingPage={isChangingPage}
        pageSize={PAGE_SIZE}
        pageVariables={variables}
        setCurrentPages={setCurrentPages}
        setIsChangingPage={setIsChangingPage}
        setPageVariables={setPageVariables}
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
