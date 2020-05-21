/* eslint-disable no-debugger */
/* eslint-disable prettier/prettier */
/* eslint-disable react/prop-types */
import React, { useEffect } from 'react'
import styled from 'styled-components'
import { useQuery } from '@apollo/react-hooks'
import { Accordion } from '@pubsweet/ui'
import { th, lighten } from '@pubsweet/ui-toolkit'
import query from './graphql'
import useMenu from './../../common/useMenu'
import BookMetadata from './Modals/BookMetadata'
import BookSettings from './Modals/BookSettings'
import BookTeams from './Modals/BookTeams'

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

  const setPageMenu = useMenu()

  useEffect(() => {
    if (data && data.getBook) {
      setPageMenu({
        payload: {
          page: [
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

  // if (loading) return null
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
