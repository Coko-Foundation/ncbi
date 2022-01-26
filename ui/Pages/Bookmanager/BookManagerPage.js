/* eslint-disable react/prop-types */
import React from 'react'
import { useQuery } from '@apollo/client'
import query from './graphql'
import { Spinner } from '../../components'
import BookChapterProccessed from './Book/BookChapterProccessed'
import BookComponentPage from './BookComponentPage'

const [WORD, PDF, XML] = ['word', 'pdf', 'xml']

const BookManagerPage = ({
  history,
  match: {
    params: { bookId, organizationId },
  },
}) => {
  const { data, loading } = useQuery(query.GET_BOOK_USERS, {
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

  const workflow = data?.getBook.workflow
  const chapterIndependently = data?.getBook.settings.chapterIndependently

  // 1. word, 2. pdf chapter procesed , 3.xml chapter procesed
  if (workflow === WORD || chapterIndependently)
    return (
      <BookChapterProccessed
        history={history}
        match={{ params: { bookId, organizationId } }}
      />
    )
  // 4. pdf(book procesed),  5.xml (book procesed)
  if ((!chapterIndependently && workflow === PDF) || workflow === XML)
    return (
      <BookComponentPage
        history={history}
        match={{ params: { bookId, organizationId } }}
      />
    )
  return <div>unknown workflow</div>
}

export default BookManagerPage
