/* eslint-disable camelcase */
/* eslint-disable no-param-reassign */
/* eslint-disable no-plusplus */
/* eslint-disable no-shadow */
/* eslint-disable no-debugger */
/* eslint-disable prettier/prettier */
/* eslint-disable react/prop-types */
import React, { useEffect, useState } from 'react'
import styled from 'styled-components'
import { useQuery, useMutation, useApolloClient } from '@apollo/react-hooks'
import { Accordion, Checkbox, TextField, Button } from '@pubsweet/ui'
import { th } from '@pubsweet/ui-toolkit'
import { cloneDeep } from 'lodash'
import DivisionContainer from './Book/DivisionContainer'
import query from './graphql'
import {
  ActionBar,
  DragAndDrop,
  NavBar,
  Document,
  IconButton,
  Line,
  BookIcon,
} from '../../components'
import { FilterButton } from '../Filters'
import useMenu from './../../common/useMenu'
import { ConfirmPublishing } from './BookComponent'
import {
  BookMetadata,
  BookSettings,
  BookTeams,
  BookUpload,
  BookTOC,
  BookPart,
  MoveBookComponents,
} from './Book/Modals'

const Root = styled.div`
  display: flex;
  flex-direction: column;
  margin-left: 20px;
  margin-right: 20px;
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
  height: ${props => props.height || '40px'};
`
const HeaderAccorddion = styled.div`
  position: absolute;
  display: flex;
  left: 100px;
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
  const [readyToPublishComponents] = useMutation(
    query.BOOK_COMPONENT_READY_TO_PUBLISH,
  )
  const Publish =
    selectedRows.length > 0
      ? selectedRows.every(x => x.status === 'pre-published')
      : false

  const readyToPublish =
    selectedRows.length > 0
      ? selectedRows.every(x => x.status === 'preview')
      : false
  const [search, setSearch] = React.useState({ value: '' })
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
      <NavBar
        navComponents={[
          <TextField
            name="search"
            onChange={event => setSearch({ value: event.target.value })}
            placeholder="search"
            value={search.value}
            width="50px!important"
          />,
          <BookTOC book={data.getBook} divisions={data.getBook.divisions} />,
          <FilterButton />,
        ]}
        pushRightAfter={1}
      >
        <Document format={data.getBook.workflow} />{' '}
        <BookIcon book={data.getBook} /> <div> {data.getBook.title}</div>
      </NavBar>
      <Root>
        {data.getBook.divisions.map(section => [
          <Accordion
            label={section.label.replace(/([a-z0-9])([A-Z])/g, '$1 $2')}
            startExpanded
          >
            {section.label === 'body' &&
            data?.getBook?.settings.group_chapters_in_parts ? (
              <HeaderAccorddion>
                <BookPart book={data.getBook} />

                <Button color={th('colorPrimaryDarker')} outline size="small">
                  Collapse all
                </Button>
              </HeaderAccorddion>
            ) : (
              ''
            )}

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

              <Column className="header">STATUS </Column>
              <Column className="header" width="200px">
                LAST UPDATED
              </Column>
            </Row>
            <DivisionContainer
              bookComponents={section.bookComponents}
              disableDnd={
                data.getBook.settings?.toc?.order_chapters_by === 'manual'
              }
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

                dataUpdate.getBook.divisions = cloneDeep(
                  dataUpdate.getBook.divisions,
                ).map(div => {
                  if (div.id === section.id) {
                    div.bookComponents = arrayMove(
                      div.bookComponents,
                      dragIndex,
                      moveIndex,
                    )
                  }
                  return div
                })

                client.writeQuery({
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
              }}
              onRowClick={item => {
                const bookComponentUrl = `/bookmanager/${bookId}/${item.bookComponentVersionId}`
                history.push(bookComponentUrl)
              }}
              pushCard={(bookComponent, index, sectionId) => {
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

                dataUpdate.getBook.divisions = cloneDeep(
                  dataUpdate.getBook.divisions,
                ).map(div => {
                  if (div.id === previousDivision.id) {
                    return previousDivision
                  }
                  if (div.id === sectionId) {
                    return foundDivision
                  }
                  return div
                })

                client.writeQuery({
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
              }}
              selectedRows={selectedRows}
              setSelectedRows={setSelectedRows}
              testId={section.label}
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
        ])}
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
            background={th('colorPrimary')}
            data-test-id="update-book-component-status"
            disabled={!readyToPublish}
            icon="check"
            onClick={() => {
              readyToPublishComponents({
                variables: {
                  bookComponents: selectedRows.map(selected => ({
                    id: selected.id,
                    status: 'pre-published',
                  })),
                },
              })
            }}
            primary
            size="small"
          >
            Ready to publish
          </IconButton>,
          <MoveBookComponents book={data?.getBook} values={selectedRows} />,
        ]}
        position="fixed"
        pushRightAfter={3}
      />
    </>
  )
}

export default props => (
  <DragAndDrop>
    <BookManagerPage {...props} />
  </DragAndDrop>
)
