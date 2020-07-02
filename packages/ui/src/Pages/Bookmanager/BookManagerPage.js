/* eslint-disable no-param-reassign */
/* eslint-disable no-plusplus */
/* eslint-disable no-shadow */
/* eslint-disable no-debugger */
/* eslint-disable prettier/prettier */
/* eslint-disable react/prop-types */
import React, { useEffect, useState } from 'react'
import styled from 'styled-components'
import { useQuery, useMutation } from '@apollo/react-hooks'
import { Accordion, Checkbox, IconButton as uiButton } from '@pubsweet/ui'

import { th, lighten } from '@pubsweet/ui-toolkit'
import { cloneDeep } from 'lodash'
import { DndProvider } from 'react-dnd'
import { HTML5Backend } from 'react-dnd-html5-backend'

import DivisionContainer from './Book/DivisionContainer'
import query from './graphql'
import { ActionBar } from '../../components'
import useMenu from './../../common/useMenu'
import { ConfirmPublishing } from './BookComponent'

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
  /* margin-left: 10px; */
  height: ${props => props.height || '40px'};
`
const IconButton = styled(uiButton)`
  background: grey;
  &:disabled {
    background: grey;
  }
  &:hover {
    background: grey;
  }
  &:focus {
    background: grey;
  }
`

const BookManagerPage = ({
  history,
  match: {
    params: { bookId },
  },
}) => {
  const [selectedRows, setSelectedRows] = useState([])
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
  const [updateBookComponent] = useMutation(query.UPDATE_BOOK_COMPONENT)
  const readyToPublish = selectedRows.filter(x => x.status === 'pre-published')
    .length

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
    }
  }, [JSON.stringify(data)])
  const checker = (arr, target) => target.every(v => arr.includes(v))
  if (loading) return null

  return (
    <>
      <Root>
        <Header>
          <Title>{data.getBook.title}</Title>
          <BookTOC book={data.getBook} divisions={data.getBook.divisions} />
        </Header>
        {data.getBook.divisions.map(section => [
          <Accordion
            label={section.label
              .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
              .toUpperCase()}
            startExpanded
          >
            <Row height="40px">
              <Column width="15px">
                <Checkbox
                  checked={
                    checker(selectedRows, section.bookComponents) &&
                    selectedRows.length &&
                    section.bookComponents.length
                  }
                  name="checkbox"
                  onChange={event => {
                    if (event.target.checked) {
                      setSelectedRows(section.bookComponents)
                    } else {
                      setSelectedRows([])
                    }
                  }}
                />
              </Column>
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
              onRowClick={item => {
                const bookComponentUrl = `/bookmanager/${bookId}/${item.id}`
                history.push(bookComponentUrl)
              }}
              selectedRows={selectedRows}
              setSelectedRows={setSelectedRows}
              updateOrder={({ listId: divisionId, index, row: { id } }) => {
                updateBookComponentOrder({
                  update: (store, { data: { updateBookComponentOrder } }) => {
                    const dataUpdate = cloneDeep(
                      store.readQuery({
                        query: query.GET_BOOK_USERS,
                        variables: {
                          id: bookId,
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
                        id: bookId,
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
            />
          </Accordion>,
          <Line />,
        ])}
      </Root>{' '}
      <ActionBar
        items={[
          <ConfirmPublishing
            book={data && data.getBook}
            bookComponents={selectedRows}
            data-test-id="update-book-component-status"
            disabled={readyToPublish === 0}
            primary
          />,

          <IconButton
            data-test-id="update-book-component-status"
            disabled={!selectedRows.length}
            onClick={() => {
              updateBookComponent({
                update: (store, { data: { updateBookComponent } }) => {
                  const data = store.readQuery({
                    query: query.GET_BOOK_COMPONENT,
                    variables: { id: selectedRows[0].id },
                  })
                  const updatedData = Object.assign(
                    {},
                    data.getBookComponent,
                    updateBookComponent,
                  )
                  // Write our data back to the cache.
                  store.writeQuery({
                    data: { getBookComponent: updatedData },
                    query: query.GET_BOOK_COMPONENT,
                    variables: { id: selectedRows[0].id },
                  })
                },
                variables: {
                  id: selectedRows[0].id,
                  input: { status: 'pre-published' },
                },
              })
            }}
            icon="check"
            primary
          >
            Ready to publish
          </IconButton>,
        ]}
      />
    </>
  )
}

export default props => (
  <DndProvider backend={HTML5Backend}>
    <BookManagerPage {...props} />
  </DndProvider>
)
