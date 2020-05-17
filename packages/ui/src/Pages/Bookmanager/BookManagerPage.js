/* eslint-disable react/prop-types */
import React, { useState } from 'react'
import styled from 'styled-components'
import { useQuery } from '@apollo/react-hooks'
import { v4 as uuidv4 } from 'uuid'
import { Accordion } from '@pubsweet/ui'
import { th, lighten } from '@pubsweet/ui-toolkit'
import query from '../Dashboard/graphql'
import useMenu from './../../common/useMenu'
import BookMetadata from './Modals/BookMetadata'
import BookSettings from './Modals/BookSettings'

const Root = styled.div`
  display: flex;
  flex-direction: column;
  margin-left: 20px;
  margin-right: 20px;
`
const Title = styled.div`
  color: ${th('colorText')};
  font-family: ${th('fontInterface')};
  font-size: ${th('fontSizeHeading5')};
  line-height: 52px;
`
const Line = styled.div`
  height: 1px;
  border: 1px solid ${lighten('colorPrimary', 0.8)};
`
const BookManagerPage = props => {
  const { bookId } = props.match.params
  const [uuidTable, refetchData] = useState(uuidv4())
  const [book, setBook] = useState({})

  const { data } = useQuery(query.GET_BOOK, {
    notifyOnNetworkStatusChange: true,
    variables: { id: bookId },
    onCompleted: bookdata => {
      setBook(bookdata.getBook)
    },
  })

  useMenu({
    pushRightAfter: 1,
    page: [
      <BookMetadata book={bookId} refetchData={refetchData} />,
      <BookSettings book={bookId} refetchData={refetchData} />,
    ],
  })

  return (
    <Root>
      <Title>{data && data.getBook && data.getBook.title}</Title>
      <Accordion label="Front">to do</Accordion>
      <Line />
      <Accordion label="Body">to do</Accordion>
      <Line />
      <Accordion label="Back">to do</Accordion>
    </Root>
  )
}

export default BookManagerPage
