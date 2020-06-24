/* eslint-disable no-param-reassign */
/* eslint-disable no-plusplus */
/* eslint-disable no-shadow */
/* eslint-disable no-debugger */
/* eslint-disable prettier/prettier */
/* eslint-disable react/prop-types */
import React, { useEffect } from 'react'
import styled from 'styled-components'
import { useQuery, useMutation } from '@apollo/react-hooks'
import { Accordion } from '@pubsweet/ui'
import { th, lighten } from '@pubsweet/ui-toolkit'
import { cloneDeep } from 'lodash'
import { DndProvider } from 'react-dnd'
import { HTML5Backend } from 'react-dnd-html5-backend'

import DivisionContainer from './Book/DivisionContainer'
import query from './graphql'
import useMenu from './../../common/useMenu'
import {
  BookMetadata,
  BookSettings,
  BookTeams,
  BookUpload,
  BookTOC,
} from './Book/Modals'

const Root = styled.div`
  display: flex;
  flex-direction: column;
  margin-left: 20px;
  margin-right: 20px;
`
const Header = styled.div`
  display: flex;
  flex-direction: row;
  align-content: space-between;
  justify-content: space-between;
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

const Column = styled.div`
  flex: 0 0 ${props => props.width || '100px'};
  display: flex;
  justify-content: center;
  flex-direction: column;
  text-align: left;
  padding: 0 0.5em;
  margin: 0px;
`

const ColumnTitle = styled.div`
  flex: 1 1;
  display: flex;
  justify-content: center;
  flex-direction: column;
  text-align: left;
  padding: 0 0.5em;
  margin: 0px;
`

const Row = styled.div`
  display: flex;
  flex-direction: row;
  flex-wrap: wrap;
  width: 100%;
  > .header {
    align-content: left;
    font-weight: 900;
  }
  margin-left: 10px;
  height: ${props => props.height || '40px'};
`

const Divisions = [
  {
    label: 'Front',
    value: 'frontMatter',
  },
  {
    label: 'Body',
    value: 'body',
  },
  {
    label: 'Back',
    value: 'backMatter',
  },
]

const BookManagerPage = ({
  history,
  match: {
    params: { bookId },
  },
}) => {
  const { data, loading } = useQuery(query.GET_BOOK_USERS, {
    variables: {
      id: bookId,
      input: {
        skip: 0,
        sort: { direction: 'asc', field: ['username'] },
        take: 10,
      },
    },
  })

  const [updateBookComponentOrder] = useMutation(
    query.UPDATE_BOOK_COMPONENT_ORDER,
  )

  const setPageMenu = useMenu()
  useEffect(() => {
    if (data && data.getBook) {
      setPageMenu({
        payload: {
          page: [
            <BookUpload book={data && data.getBook} />,
            <BookMetadata book={data && data.getBook} />,
            <BookSettings book={data && data.getBook} />,
            <BookTeams book={data && data.getBook} />,
          ],
          pushRightAfter: 2,
        },
        type: 'update',
      })
      // const bookComponents = []
      // setOrder(bookComponents)
    }
  }, [JSON.stringify(data)])

  if (loading) return null

  return (
    <Root>
      <Header>
        <Title>{data.getBook.title}</Title>
        <BookTOC book={data.getBook} divisions={data.getBook.divisions} />
      </Header>
      {data.getBook.divisions.map(section => [
        <Accordion label={section.label} startExpanded>
          <Row height="40px">
            <ColumnTitle className="header">TITLE</ColumnTitle>
            <Column className="header">VERSION</Column>
            <Column className="header" width="150px">
              LAST PUBLISHED
            </Column>
            <Column className="header">STATUS </Column>
            <Column className="header" width="200px">
              LAST UPDATED
            </Column>
          </Row>
          <DivisionContainer
            bookComponents={section.bookComponents}
            id={section.id}
            updateOrder={({ listId: divisionId, index, row: { id } }) => {
              updateBookComponentOrder({
                update: (store, { data: { updateBookComponentOrder } }) => {
                  const dataUpdate = cloneDeep(
                    store.readQuery({
                      query: query.GET_BOOK_USERS,
                      variables: {
                        id: data.getBook.id,
                        input: {
                          skip: 0,
                          sort: { direction: 'asc', field: ['username'] },
                          take: 10,
                        },
                      },
                    }),
                  )

                  dataUpdate.getBook.divisions =
                    updateBookComponentOrder.divisions

                  store.writeQuery({
                    data: dataUpdate,
                    query: query.GET_BOOK_USERS,
                    variables: {
                      id: data.getBook.id,
                      input: {
                        skip: 0,
                        sort: { direction: 'asc', field: ['username'] },
                        take: 10,
                      },
                    },
                  })
                },
                variables: {
                  bookId: data.getBook.id,
                  divisionId,
                  id,
                  index,
                },
              })
            }}
            // onRowClick={() => {
            //   const bookComponentUrl = `/bookmanager/${bookId}/${item.id}`
            //   history.push(bookComponentUrl)
            // }}
          />
        </Accordion>,
        <Line />,
      ])}
    </Root>
  )
}

export default props => (
  <DndProvider backend={HTML5Backend}>
    <BookManagerPage {...props} />
  </DndProvider>
)
