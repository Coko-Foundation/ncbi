/* eslint-disable no-param-reassign */
/* eslint-disable no-plusplus */
/* eslint-disable no-shadow */
/* eslint-disable no-debugger */
/* eslint-disable prettier/prettier */
/* eslint-disable react/prop-types */
import React, { useEffect, useState } from 'react'
import styled from 'styled-components'
import { useQuery, useMutation, useApolloClient } from '@apollo/react-hooks'
import { Accordion, Checkbox, IconButton } from '@pubsweet/ui'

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

const arrayMove = (arr, oldIndex, newIndex) => {
  if (newIndex >= arr.length) {
    let k = newIndex - arr.length + 1
    while (k--) {
      arr.push(undefined)
    }
  }
  arr.splice(newIndex, 0, arr.splice(oldIndex, 1)[0])
  return arr // for testing
}

const BookManagerPage = ({
  history,
  match: {
    params: { bookId },
  },
}) => {
  const client = useApolloClient()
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
  const [updateBookComponents] = useMutation(query.UPDATE_BOOK_COMPONENTS)

  const Publish =
    selectedRows.length > 0
      ? selectedRows.every(x => x.status === 'pre-published')
      : false

  const readyToPublish =
    selectedRows.length > 0
      ? selectedRows.every(x => x.status === 'preview')
      : false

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

      const updatedSelection = selectedRows.map(sel => {
        data.getBook.divisions.forEach(div => {
          div.bookComponents.forEach(bc => {
            if (sel.id === bc.id) {
              sel = bc
            }
          })
        })
        return sel
      })

      setSelectedRows([...updatedSelection])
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
        {data.getBook.divisions.map(section =>
          // debugger
          [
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
                        setSelectedRows(
                          section.bookComponents.concat(selectedRows),
                        )
                      } else {
                        const removeIndex = []
                        section.bookComponents.forEach(bc => {
                          selectedRows.forEach((selectedBc, index) => {
                            if (bc.id === selectedBc.id) {
                              removeIndex.push(selectedBc.id)
                            }
                          })
                        })

                        const updatedSelectedRows = selectedRows.filter(
                          sel => !removeIndex.includes(sel.id),
                        )

                        setSelectedRows([...updatedSelectedRows])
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
                moveCard={(dragIndex, moveIndex) => {
                  const dataUpdate = cloneDeep(
                    client.readQuery({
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

                  const foundDivision = cloneDeep(
                    dataUpdate.getBook.divisions,
                  ).find(div => div.id === section.id)

                  foundDivision.bookComponents = arrayMove(
                    foundDivision.bookComponents,
                    dragIndex,
                    moveIndex,
                  )

                  // console.log(foundDivision)
                  // debugger

                  client.writeData({
                    data: foundDivision,
                    id: `Division:${section.id}`,
                  })
                }}
                onRowClick={item => {
                  const bookComponentUrl = `/bookmanager/${bookId}/${item.bookComponentVersionId}`
                  history.push(bookComponentUrl)
                }}
                pushCard={(bookComponent, index, sectionId) => {
                  const foundDivision = section

                  const previousDivision = data.getBook.divisions.find(
                    div => div.id === bookComponent.listId,
                  )
                  bookComponent.listId = sectionId
                  const foundIndex = previousDivision.bookComponents.findIndex(
                    div => div.id === bookComponent.row.id,
                  )
                  previousDivision.bookComponents.splice(foundIndex, 1)
                  ;(foundDivision?.bookComponents || []).splice(
                    index,
                    0,
                    bookComponent.row,
                  )

                  client.writeData({
                    data: previousDivision,
                    id: `Division:${previousDivision.id}`,
                  })

                  client.writeData({
                    data: bookComponent.row,
                    id: `BookComponent:${bookComponent.row.id}`,
                  })

                  client.writeData({
                    data: foundDivision,
                    id: `Division:${sectionId}`,
                  })
                }}
                selectedRows={selectedRows}
                setSelectedRows={setSelectedRows}
                updateOrder={({ listId: divisionId, index, row: { id } }) => {
                  updateBookComponentOrder({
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
          ],
        )}
      </Root>{' '}
      <ActionBar
        items={[
          <ConfirmPublishing
            book={data && data.getBook}
            bookComponents={selectedRows}
            data-test-id="update-book-component-status"
            disabled={!Publish}
          />,

          <IconButton
            data-test-id="update-book-component-status"
            disabled={!readyToPublish}
            icon="check"
            onClick={() => {
              updateBookComponents({
                update: (store, { data: { updateBookComponents } }) => {
                  // console.log(updateBookComponents, store)
                  // debugger
                  // const dataUpdate = cloneDeep(
                  //   store.readQuery({
                  //     query: query.GET_BOOK_USERS,
                  //     variables: {
                  //       id: bookId,
                  //       input: {
                  //         skip: 0,
                  //         sort: { direction: 'asc', field: ['username'] },
                  //         take: 10,
                  //       },
                  //     },
                  //   }),
                  // )
                  // dataUpdate.getBook.divisions = dataUpdate.getBook.divisions.map(
                  //   div => {
                  //     div.bookComponents = div.bookComponents.map(bc => {
                  //       updateBookComponents.forEach(updateBookComponent => {
                  //         if (bc.id === updateBookComponent.id) {
                  //           bc = Object.assign(
                  //             {},
                  //             { ...bc },
                  //             {
                  //               status: updateBookComponent.status,
                  //             },
                  //           )
                  //         }
                  //       })
                  //       return cloneDeep(bc)
                  //     })
                  //     return div
                  //   },
                  // )
                  // const updatedBook = Object.assign({}, dataUpdate.getBook, {
                  //   divisions: [...dataUpdate.getBook.divisions],
                  // })
                  // store.writeQuery({
                  //   data: {
                  //     getBook: cloneDeep(updatedBook),
                  //   },
                  //   query: query.GET_BOOK_USERS,
                  //   variables: {
                  //     id: bookId,
                  //     input: {
                  //       skip: 0,
                  //       sort: { direction: 'asc', field: ['username'] },
                  //       take: 10,
                  //     },
                  //   },
                  // })
                },
                variables: {
                  bookComponents: selectedRows.map(selected => ({
                    id: selected.id,
                    status: 'pre-published',
                  })),
                },
              })
            }}
            primary
          >
            Ready to publish
          </IconButton>,
        ]}
        position="fixed"
      />
    </>
  )
}

export default props => (
  <DndProvider backend={HTML5Backend}>
    <BookManagerPage {...props} />
  </DndProvider>
)
