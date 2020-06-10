/* eslint-disable no-shadow */
/* eslint-disable no-debugger */
/* eslint-disable prettier/prettier */
/* eslint-disable react/prop-types */
import React, { useEffect, useState } from 'react'
import styled from 'styled-components'
import { useQuery } from '@apollo/react-hooks'
import { Accordion } from '@pubsweet/ui'
import { th, lighten } from '@pubsweet/ui-toolkit'
import query from './graphql'
import useMenu from '../../common/useMenu'
import BookMetadata from './Modals/BookMetadata'
import BookSettings from './Modals/BookSettings'
import BookTeams from './Modals/BookTeams'
import BookUpload from './Modals/BookUpload'

const Root = styled.div`
  display: flex;
  flex-direction: column;
  margin-left: 20px;
  margin-right: 20px;
`

const BookComponentPage = props => {
  const { bookId, bookComponentId } = props.match.params

  // const [rowModal, setRowModal] = useState()

  const { data } = useQuery(query.GET_BOOK_USERS, {
    variables: {
      id: bookId,
      input: {
        skip: 0,
        sort: { direction: 'asc', field: ['username'] },
        take: 10,
      },
    },
  })

  const { data: bookComponents } = useQuery(query.GET_BOOK_COMPONENTS, {
    variables: { bookId },
  })

  const setPageMenu = useMenu()
  const bookurl =
    `/bookmanager/${data}` && data.getBook && data && data.getBook.id

  useEffect(() => {
    if (data && data.getBook) {
      setPageMenu({
        payload: {
          page: [
            <a href={bookurl}>{data && data.getBook && data.getBook.title}</a>,
            <BookUpload book={data.getBook} />,
            <BookMetadata book={data.getBook} />,
            <BookSettings book={data.getBook} />,
            <BookTeams book={data.getBook} />,
          ],
          pushRightAfter: 1,
        },
        type: 'update',
      })
    }
  }, [data])

  return <Root>book component</Root>
}

export default BookComponentPage
