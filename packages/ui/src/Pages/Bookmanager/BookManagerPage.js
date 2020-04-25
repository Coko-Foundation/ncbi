/* eslint-disable react/prop-types */
import React from 'react'
import styled from 'styled-components'
import { useQuery } from '@apollo/react-hooks'
import query from '../Dashboard/graphql'
import useMenu from './../../common/useMenu'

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

  useMenu({ pushRightAfter: 1 })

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
