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
import { Accordion, TextField, Button } from '@pubsweet/ui'
import { th } from '@pubsweet/ui-toolkit'
import _, { cloneDeep } from 'lodash'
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

const unflatten = arr => {
  const tree = []
  const mappedArr = {}
  let arrElem
  let mappedElem

  // First map the nodes of the array to an object -> create a hash table.
  for (let i = 0, len = arr.length; i < len; i++) {
    arrElem = arr[i]
    mappedArr[arrElem.id] = arrElem
    mappedArr[arrElem.id].children = []
  }

  // eslint-disable-next-line no-restricted-syntax
  for (const id in mappedArr) {
    // eslint-disable-next-line no-prototype-builtins
    if (mappedArr.hasOwnProperty(id)) {
      mappedElem = mappedArr[id]
      // If the element is not at the root level, add it to its parent array of children.
      if (mappedElem.parentid) {
        mappedArr[mappedElem.parentid].children.push(mappedElem)
      }
      // If the element is at the root level, add it to first level elements array.
      else {
        tree.push(mappedElem)
      }
    }
  }
  return tree
}

const BookManagerPage = ({
  history,
  match: {
    params: { bookId },
  },
}) => {
  const client = useApolloClient()
  const [selectedRows, setSelectedRows] = useState([])
  const [collapseAll, setcollapseAll] = useState(false)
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
  // eslint-disable-next-line no-unused-vars
  const checker = (arr, target) => target.every(v => arr.includes(v))
  if (loading) return null
  const bcFullList = [...data?.getBook.bookComponents]
  const bcFullList1 = [...data?.getBook.bookComponents]

  _.forEach(bcFullList, item => {
    _.forEach(bcFullList1, i => {
      if (item.id === i.id) return false
      if (
        item.id !== i.id &&
        i.bookComponents.findIndex(el => el === item.id) > -1
      ) {
        item.parentid = i.id
        return false
      }
      return true
    })
  })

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
                <Button
                  color={th('colorPrimaryDarker')}
                  onClick={() => setcollapseAll(!collapseAll)}
                  outline
                  size="small"
                >
                  {collapseAll ? 'Expand' : 'Collapse all'}
                </Button>
              </HeaderAccorddion>
            ) : (
              ''
            )}

            <DivisionContainer
              bookComponents={unflatten(
                bcFullList.filter(item => item.divisionId === section.id),
              )}
              collapseAll={collapseAll}
              disableDnd={
                data.getBook.settings?.toc?.order_chapters_by === 'manual'
              }
              divisionId={section.id}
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
                const divisionIndex = dataUpdate.getBook.divisions.findIndex(
                  item => item.id === section.id,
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

                const sorting =
                  dataUpdate.getBook.divisions[divisionIndex].bookComponents
                const result = []

                sorting.forEach(key => {
                  let found = false
                  dataUpdate.getBook.bookComponents.filter(item => {
                    if (!found && item.id === key) {
                      result.push(item)
                      found = true
                      return false
                    }
                    return true
                  })
                })
                dataUpdate.getBook.bookComponents = result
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
                console.log('push card', bookComponent, index, sectionId)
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
              updateOrder={({
                listId: divisionId,
                index,
                row: { id, partId },
              }) => {
                console.log('update order in backend', {
                  bookId: data.getBook.id,
                  divisionId,
                  id,
                  index,
                  partId,
                })
                updateBookComponentOrder({
                  variables: {
                    bookId: data.getBook.id,
                    divisionId,
                    id,
                    index,
                    partId,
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
