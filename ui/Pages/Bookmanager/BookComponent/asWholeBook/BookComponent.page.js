/* eslint-disable react/prop-types */

import React, { useEffect } from 'react'
import { useQuery } from '@apollo/client'
import { useParams } from 'react-router-dom'

import BookComponentAsWholeBookPage from '../../BookComponentAsWholeBookPage'
import { Spinner } from '../../../../components'
import {
  GET_BOOK_USERS,
  CONVERT_SUBSCRIPTION,
} from '../../../../../app/graphql/bookComponent'
import Granthub from '../../../../../app/pages/_helpers/Granthub'

const PAGE = 'bookComponent'

const BookComponentManager = () => {
  const { bookId } = useParams()

  const { loading: loadingBook, data: bookData, subscribeToMore } = useQuery(
    GET_BOOK_USERS,
    {
      variables: {
        id: bookId,
        input: {
          skip: 0,
          sort: { direction: 'asc', field: ['username'] },
          take: 10,
        },
      },
    },
  )

  useEffect(() => {
    subscribeToMore({
      document: CONVERT_SUBSCRIPTION,
      updateQuery: (prev, { subscriptionData }) => {
        if (!subscriptionData.data) return prev
        return null
      },
      variables: { bookId },
    })
  })

  /* DATA WRANGLING */
  const book = bookData?.getBook

  const workflow = book?.workflow
  // const isWord = workflow === 'word'

  const createNewBookcomponentVersion = async () => {}

  const searchGranthubFn = searchValue => Granthub.search(searchValue, PAGE)

  if (loadingBook) return <Spinner pageLoader />

  return (
    <BookComponentAsWholeBookPage
      book={book}
      createNewBookcomponentVersion={createNewBookcomponentVersion}
      iconName="book"
      loadingBook={loadingBook}
      loadingNewVersion={false}
      searchGranthub={searchGranthubFn}
      workflow={workflow}
    />
  )
}

export default BookComponentManager
