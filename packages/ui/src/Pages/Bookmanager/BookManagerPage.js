/* eslint-disable react/prop-types */
import React, { useState } from 'react'
import styled from 'styled-components'
import { useQuery } from '@apollo/react-hooks'
import { v4 as uuidv4 } from 'uuid'

import query from '../Dashboard/graphql'
import useMenu from './../../common/useMenu'
import BookMetadata from './Modals/BookMetadata'

const Root = styled.div`
  display: flex;
  flex-direction: column;
  margin-left: 20px;
`
const BookManagerPage = props => {
  const { bookId } = props.match.params
  const [uuidTable, refetchData] = useState(uuidv4())

  // eslint-disable-next-line no-unused-vars
  const { loading, data, refetch } = useQuery(query.GET_BOOK, {
    notifyOnNetworkStatusChange: true,
    variables: { id: bookId },
  })

  useMenu({
    pushRightAfter: 1,
    page: [<BookMetadata refetchData={refetchData} />],
  })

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
