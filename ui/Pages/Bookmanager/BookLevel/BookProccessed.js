/* eslint-disable react/jsx-key */
/* eslint-disable react/prop-types */
import React, { useEffect } from 'react'
import styled from 'styled-components'
import { useQuery } from '@apollo/client'
import { Status, NavBar, DocumentIcon, SvgIcon } from '../../../components'

import query from '../graphql'

import useMenu from '../../../common/useMenu'
import { BookMetadata, BookSettings, BookTeams } from '../Book/Modals'
import BookProcessingTabs from './Tabs'

const Root = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;
`

const IconWraper = styled.div`
  margin-left: 8px;
  margin-right: 8px;
`

const RootPage = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;
`

const BookManagerPage = ({
  history,
  match: {
    params: { bookId, organizationid },
  },
}) => {
  // #region  Tree and hande data change
  const setPageMenu = useMenu()

  const { data, loading, subscribeToMore } = useQuery(query.GET_BOOK_USERS, {
    variables: {
      id: bookId,
      input: {
        skip: 0,
        sort: { direction: 'asc', field: ['username'] },
        take: 10,
      },
    },
  })

  const LastPublishedDate = ({ book }) => {
    if (!book.metadata?.pub_date) return null
    return <span>Last Published: {book.metadata?.pub_date}</span>
  }

  useEffect(() => {
    if (data && data.getBook) {
      setPageMenu({
        payload: {
          page: [
            <BookMetadata book={data && data.getBook} key="book_meta" />,
            <BookSettings book={data && data.getBook} key="book_settings" />,
            <BookTeams book={data && data.getBook} key="book_teams" />,
          ],
          pushRightAfter: 1,
        },
        type: 'update',
      })
    }
  }, [JSON.stringify(data)])
  // #endregion

  useEffect(() => {
    subscribeToMore({
      document: query.CONVERT_SUBSCRIPTION,
      updateQuery: (prev, { subscriptionData }) => {
        if (!subscriptionData.data) return prev
        return null
      },
      variables: { bookId },
    })
  })

  if (loading) return null
  return (
    <RootPage>
      <NavBar
        pushRightAfter={1}
        rightComponent={[
          <LastPublishedDate book={data?.getBook} />,
          <Status status={`${data?.getBook.workflow} Conversion`} />,
        ]}
      >
        <DocumentIcon format={data?.getBook.workflow} />
        <IconWraper>
          <SvgIcon
            name={
              data?.getBook.workflow === 'word' ? 'bookWithChapters' : 'book'
            }
          />
        </IconWraper>
        <div> {data?.getBook.title}</div>
      </NavBar>
      <Root>
        <BookProcessingTabs book={data?.getBook} />
      </Root>
    </RootPage>
  )
}

export default BookManagerPage
