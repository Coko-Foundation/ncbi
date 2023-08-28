/* eslint-disable react/prop-types */
import React from 'react'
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
  const { data, loading, subscribeToMore, refetch } = useQuery(query.GET_BOOK, {
    variables: {
      id: bookId,
      input: {
        skip: 0,
        sort: { direction: 'asc', field: ['username'] },
        take: 10,
      },
    },
  })

  if (loading) return <Spinner label="Loading data..." pageLoader />

  const chapterIndependently = data?.getBook.settings.chapterIndependently

  if (chapterIndependently)
    return (
      <BookChapterProccessed
        data={data}
        refetch={refetch}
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
