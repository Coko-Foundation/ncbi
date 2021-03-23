/* eslint-disable react/jsx-key */
/* eslint-disable react/prop-types */
import React from 'react'
import { useQuery } from '@apollo/client'
import query from './graphql'
import BookChapterProccessed from './Book/BookChapterProccessed'
import BookProccessed from './BookLevel/BookProccessed'

const [WORD, PDF, XML] = ['word', 'pdf', 'xml']

const BookManagerPage = ({
  history,
  match: {
    params: { bookId, organizationid },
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

  if (loading) return null

  if (data?.getBook.workflow === WORD)
    // 1. word, 2. pdf chapter procesed , 3.xml chapter procesed
    return (
      <BookChapterProccessed
        history={history}
        match={{ params: { bookId, organizationid } }}
      />
    )
  if (data?.getBook.workflow === PDF || data?.getBook.workflow === XML)
    // pdf,  xml (book procesed)
    return (
      <BookProccessed
        history={history}
        match={{ params: { bookId, organizationid } }}
      />
    )
  return <div>unknown workflow</div>
}

export default BookManagerPage
