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
// import { ActionBar } from '../../components'
import { BookMetadata, BookSettings, BookTeams, BookUpload } from './Modals'

import { BookComponentTabs } from '../Bookmanager/Form'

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

  const { data: bookComponent } = useQuery(query.GET_BOOK_COMPONENT, {
    variables: { id: bookComponentId },
  })

  console.log('bookComponent', bookComponent && bookComponent.getBookComponent)

  const setPageMenu = useMenu()
  const bookurl = `/bookmanager/${bookId}`

  useEffect(() => {
    if (data && data.getBook) {
      setPageMenu({
        payload: {
          page: [
            <Link to={bookurl}>
              {data && data.getBook && data.getBook.title}
            </Link>,
            <BookUpload book={data.getBook} />,
            <BookMetadata book={data.getBook} />,
            <BookSettings book={data.getBook} />,
            <BookTeams book={data.getBook} />,
          ],
          pushRightAfter: 2,
        },
        type: 'update',
      })
    }
  }, [data])
  // const modalRef = useRef(null)

  return (
    <>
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
          {bookComponent && bookComponent.getBookComponent.title}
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
        <>
          <BookComponentTabs
            values={bookComponent && bookComponent.getBookComponent}
          />
        </>
      </Root>
    </>
  )
}

export default BookComponentPage
