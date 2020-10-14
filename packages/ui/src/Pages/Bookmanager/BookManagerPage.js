/* eslint-disable no-unused-vars */
/* eslint-disable consistent-return */
/* eslint-disable react/jsx-sort-props */
/* eslint-disable no-unused-expressions */
/* eslint-disable sort-keys */
/* eslint-disable camelcase */
/* eslint-disable no-param-reassign */
/* eslint-disable no-plusplus */
/* eslint-disable no-shadow */
/* eslint-disable no-debugger */
/* eslint-disable react/prop-types */
import React, { useEffect, useState } from 'react'
import styled from 'styled-components'
import { useQuery, useMutation, useApolloClient } from '@apollo/react-hooks'
import { getOperationName } from 'apollo-utilities'
import { Accordion, TextField, Button, Checkbox } from '@pubsweet/ui'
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
  Notification,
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
import {
  arrayMove,
  unflatten,
  sortedBookComponents,
  pushCardFn,
  dragComponentFn,
  bcListFlat,
} from './bookManagerFunctions'

const Root = styled.div`
  display: flex;
  flex-direction: column;
  margin-left: 20px;
  margin-right: 20px;
`
const SelectAll = styled.div`
  margin-left: 32px;
  padding: 8px;
`
const HeaderAccorddion = styled.div`
  position: absolute;
  display: flex;
  left: 100px;
`
const PART = 'part'
const BookManagerPage = ({
  history,
  match: {
    params: { bookId },
  },
}) => {
  const client = useApolloClient()
  const [selectedRows, setSelectedRows] = useState([])
  const [collapseAll, setcollapseAll] = useState(false)
  const [selectAll, setSelectAll] = useState(false)
  const [search, setSearch] = useState({ value: '' })
  const [collapsed, setCollapsed] = useState([])
  const [treeList, setTreeList] = useState()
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

  const setCollapsedPart = partId => {
    const indx = collapsed.findIndex(x => x === partId)
    if (indx < 0) {
      const arr = cloneDeep(collapsed)
      arr.push(partId)
      setCollapsed(arr)
    } else {
      const arr = cloneDeep(collapsed)
      arr.splice(indx, 1)
      setCollapsed(arr)
    }
  }
  useEffect(() => {
    if (collapseAll) {
      setCollapsed(
        cloneDeep(
          // eslint-disable-next-line array-callback-return
          data?.getBook?.bookComponents.map(itm => {
            if (itm.componentType === PART) {
              return itm.id
            }
          }),
        ),
      )
    } else {
      setCollapsed([])
    }
  }, [collapseAll])

  useEffect(() => {
    if (selectAll) {
      const body = data.getBook.divisions.find(div => div.label === 'body')
      setSelectedRows(
        cloneDeep(
          data?.getBook?.bookComponents.filter(
            itm => itm.componentType !== PART && itm.divisionId === body.id,
          ),
        ),
      )
    } else {
      setSelectedRows([])
    }
  }, [selectAll])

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
      const bcFullList = bcListFlat(data)

      setTreeList(bcFullList)
    }
  }, [JSON.stringify(data)])
  // #endregion

  useEffect(() => {
    subscribeToMore({
      document: query.CONVERT_SUBSCRIPTION,
      updateQuery: (prev, { subscriptionData }) => {
        if (!subscriptionData.data) return prev
        console.log(subscriptionData)
      },
      variables: { bookId },
    })
  }, [])

  if (loading) return null
  return (
    <>
      <NavBar
        navComponents={[
          // <TextField
          //   name="search"
          //   onChange={event => setSearch({ value: event.target.value })}
          //   placeholder="search"
          //   value={search.value}
          //   width="50px!important"
          // />,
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
                  {collapseAll ? 'Expand all' : 'Collapse all'}
                </Button>
              </HeaderAccorddion>
            ) : (
              ''
            )}
            {section.label === 'body' && (
              <SelectAll>
                <Checkbox
                  label="Select All "
                  checked={selectAll}
                  onChange={event => setSelectAll(event.target.checked)}
                />
              </SelectAll>
            )}
            <DivisionContainer
              book={data && data.getBook}
              bookComponents={sortedBookComponents(
                treeList?.filter(item => item.divisionId === section.id),
                section.bookComponents,
              )}
              canDrag={
                data.getBook.settings?.toc?.order_chapters_by === 'manual'
              }
              key={`division${section.id}`}
              divisionId={section.id}
              divisionName={section.label}
              id={section.id}
              dragComponent={({ operation, monitor, targetRow, moveIndex }) => {
                const { returnObj, dataUpdate } = dragComponentFn({
                  operation,
                  monitor,
                  targetRow,
                  moveIndex,
                  client,
                  data,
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

                return returnObj
              }}
              onRowClick={item => {
                const bookComponentUrl = `/bookmanager/${bookId}/${item.bookComponentVersionId}`
                history.push(bookComponentUrl)
              }}
              pushCard={(bookComponent, index, sectionId) => {
                try {
                  const dataUpdate = pushCardFn(
                    bookComponent,
                    index,
                    sectionId,
                    client,
                    data,
                    section,
                  )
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
                } catch (e) {
                  Notification({
                    type: 'danger',
                    title: 'An error happened',
                    message: 'cant drop',
                  })
                }
              }}
              selectedRows={selectedRows}
              setSelectedRows={setSelectedRows}
              collapsed={collapsed}
              setCollapsedPart={setCollapsedPart}
              testId={section.label}
              updateOrder={({
                listId: divisionId,
                index,
                row: { id, partId },
              }) => {
                const correctDivision =
                  divisionId &&
                  data.getBook.divisions.findIndex(x => x.id === divisionId) >
                    -1

                const correctPart =
                  !partId ||
                  (partId &&
                    data.getBook.parts.findIndex(x => x.id === partId) > -1)
                if (correctDivision && correctPart) {
                  updateBookComponentOrder({
                    refetchQueries: [getOperationName(query.GET_BOOK_USERS)],
                    variables: {
                      bookId: data.getBook.id,
                      divisionId,
                      ids: [id],
                      index,
                      partId,
                    },
                  })
                } else {
                  !correctDivision
                    ? Notification({
                        type: 'warning',
                        message: 'Cant drop outside divisions',
                      })
                    : null
                  !correctPart
                    ? Notification({
                        type: 'warning',
                        message: 'Cant drop in a chapter',
                      })
                    : null
                }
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
          <MoveBookComponents
            book={data?.getBook}
            treeList={treeList}
            bookComponents={selectedRows}
            disabled={selectedRows.length}
            setSelectedRows={setSelectedRows}
            setSelectAll={setSelectAll}
          />,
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
