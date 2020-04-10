/* eslint-disable react/prop-types */
import React from 'react'
import styled from 'styled-components'
import { H1, H2 } from '@pubsweet/ui'
import { useQuery } from '@apollo/react-hooks'
import query from '../Dashboard/graphql'

const Root = styled.div`
  display: flex;
  flex-direction: column;
  margin-left: 20px;
`
const BookManagerPage = props => {
  const { bookId } = props.match.params

  // eslint-disable-next-line no-unused-vars
  const { loading, data, refetch } = useQuery(query.GET_BOOK, {
    notifyOnNetworkStatusChange: true,
    variables: { id: bookId },
  })
  // {data && data.getBook && data.getBook.title}
  return (
    <Root>
      <strong> Book Manager</strong> <br />
      <div>
        <i>{data && data.getBook && data.getBook.title}</i>
      </div>
    </Root>
  )
}

export default BookManagerPage
