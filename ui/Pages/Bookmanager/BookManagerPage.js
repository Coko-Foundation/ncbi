/* eslint-disable react/prop-types */
import React, { useState } from 'react'
import { useQuery, useLazyQuery, useApolloClient } from '@apollo/client'
import { cloneDeep } from 'lodash'
import query from './graphql'
import { Spinner } from '../../components'
import BookChapterProccessed from './Book/BookChapterProccessed'
import WholeBookPage from './BookComponent/asWholeBook/BookComponent.page'

let nextIds = 0
let lock = true

const BookManagerPage = ({
  history,
  match: {
    params: { bookId, organizationId },
  },
}) => {
  const client = useApolloClient()

  const [bookComponents, setBookComponents] = useState([])

  const { data, loading, subscribeToMore } = useQuery(query.GET_BOOK, {
    variables: {
      id: bookId,
      input: {
        skip: 0,
        sort: { direction: 'asc', field: ['username'] },
        take: 10,
      },
    },
  })

  const tempData = cloneDeep(data)

  // console.log(tempData, 'rerender')

  const [nextBookComponents] = useLazyQuery(
    query.GET_BOOKCOMPONENTS_PARTIALLY,
    {
      onCompleted: res => {
        // console.log('setBookComponents')
        lock = true

        setBookComponents(
          bookComponents.concat(res.getBookComponentsOnly.bookComponents),
        )
      },
    },
  )

  if (loading) return <Spinner label="Loading data..." pageLoader />

  if (lock) {
    lock = false

    const body = tempData?.getBook?.divisions.find(div => div.label === 'body')

    // console.log(
    //   body.bookComponents.slice(nextIds, nextIds + 100).length,
    //   length,
    // )

    if (body.bookComponents.slice(nextIds, nextIds + 100).length > 0) {
      nextBookComponents({
        variables: {
          ids: body.bookComponents.slice(nextIds, nextIds + 100),
        },
      })

      nextIds += 100
      // console.log(nextIds)
    } else {
      const dataUpdate = cloneDeep(
        client.readQuery({
          query: query.GET_BOOK,
          variables: {
            id: bookId,
            input: {
              skip: 0,
              sort: { direction: 'asc', field: ['username'] },
              take: 10,
            },
          },
        }),
      )

      dataUpdate.getBook.bookComponents = bookComponents

      client.writeQuery({
        data: cloneDeep(dataUpdate),
        query: query.GET_BOOK,
        variables: {
          id: bookId,
          input: {
            skip: 0,
            sort: { direction: 'asc', field: ['username'] },
            take: 10,
          },
        },
      })
      // const d = client.readQuery({
      //   query: query.GET_BOOK,
      //   variables: {
      //     id: bookId,
      //     input: {
      //       skip: 0,
      //       sort: { direction: 'asc', field: ['username'] },
      //       take: 10,
      //     },
      //   },
      // })
      // console.log(d)
      // debugger
    }
  }

  tempData.getBook.bookComponents = bookComponents

  const chapterIndependently = tempData?.getBook.settings.chapterIndependently

  if (chapterIndependently)
    return (
      <BookChapterProccessed
        data={tempData}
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
