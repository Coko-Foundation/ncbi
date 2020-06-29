/* eslint-disable no-shadow */
/* eslint-disable no-debugger */
/* eslint-disable prettier/prettier */
/* eslint-disable react/prop-types */
import React, { useEffect } from 'react'
import styled from 'styled-components'
import { useQuery } from '@apollo/react-hooks'
import { Icon, Link } from '@pubsweet/ui'
import { th } from '@pubsweet/ui-toolkit'
import query from './graphql'
import useMenu from '../../common/useMenu'
import { BookMetadata, BookSettings, BookTeams } from './Book/Modals'

import { BookComponentTabs } from './BookComponent'

const Root = styled.div`
  display: flex;
  flex-direction: row;
  height: 100%;
`

const PageMenu = styled.a`
  font-family: ${th('fontInterface')};
  font-size: ${th('fontSizeBase')};
  height: 25px;
  background: #eeeeee;
  max-width: 100%;
  display: flex;
  padding: 2px 8px;
  align-items: center;
  margin-top: -5px;
`
const Part = styled.div`
  width: 33%;
  text-align: ${props => props.align};
  align-items: center;
`
const Center = styled.div`
  display: flex;
  align-items: center;
  height: 100%;
  cursor: pointer;
`

const Right = styled.div`
  display: flex;
  align-items: center;
  height: 100%;
  justify-content: flex-end;
  cursor: pointer;
`

const BookComponentPage = props => {
  const { bookId, bookComponentId } = props.match.params
  const { prev, next } = props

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
  let bookObject = (data && data.getBook) || {}

  const { data: bookComponent } = useQuery(query.GET_BOOK_COMPONENT, {
    variables: { id: bookComponentId },
  })

  const setPageMenu = useMenu()
  const bookurl = `/bookmanager/${bookId}`
  console.log(
    'bookComponent----------',
    bookComponent && bookComponent.getBookComponent,
  )
  useEffect(() => {
    if (data && data.getBook) {
      setPageMenu({
        payload: {
          page: [
            <Link to={bookurl}>
              {data && data.getBook && data.getBook.title}
            </Link>,
            <BookMetadata book={data.getBook} />,
            <BookSettings book={data.getBook} />,
            <BookTeams book={data.getBook} />,
          ],
          pushRightAfter: 2,
        },
        type: 'update',
      })
    }
    bookObject = (data && data.getBook) || {}
  }, [data])

  return (
    <>
      {/* todo: will refactor this when we make it with next and previus book component */}
      <PageMenu>
        <Part align="left">
          {prev ? (
            <Center onClick={prev}>
              <Icon>chevron-left</Icon>
              <span>Previous</span>
            </Center>
          ) : (
            ''
          )}
        </Part>
        <Part align="center">
          <strong>
            {bookComponent &&
              (bookComponent.getBookComponent.title || '').replace(
                /<[^>]+>/g,
                '',
              )}
          </strong>
        </Part>
        <Part align="right">
          {next ? (
            <Right onClick={next}>
              <span>Next: </span>
              <Icon>chevron-right</Icon>
            </Right>
          ) : (
            ''
          )}
        </Part>
      </PageMenu>
      <Root>
        {bookComponent ? (
          <BookComponentTabs
            book={bookObject}
            values={bookComponent && bookComponent.getBookComponent}
          />
        ) : null}
      </Root>
    </>
  )
}

export default BookComponentPage
