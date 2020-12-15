/* eslint-disable no-unused-expressions */
/* eslint-disable react/jsx-props-no-spreading */
/* eslint-disable react/jsx-key */
/* eslint-disable no-param-reassign */
/* eslint-disable consistent-return */
/* eslint-disable react/jsx-sort-props */
/* eslint-disable react/prop-types */
import React, { useEffect, useState } from 'react'
import styled from 'styled-components'
import { useQuery, useMutation, useApolloClient } from '@apollo/client'
import { getOperationName } from '@apollo/client/utilities'
import { Button } from '@pubsweet/ui'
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
  Notification,
  Checkbox,
  Accordion,
  ButtonGroup,
} from '../../components'
import { FilterButton } from '../Filters'
import useMenu from '../../common/useMenu'
import { ConfirmPublishing, ReadyToPublishModal } from './BookComponent'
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
  getTreeList,
  pushCardFn,
  dragComponentFn,
  bcListFlat,
  casheUpdate,
} from './bookManagerFunctions'

const Root = styled.div`
  display: flex;
  flex-direction: column;
  margin-left: 20px;
  margin-right: 20px;
`

const RootPage = styled.div`
  margin-bottom: 80px;
`

const SelectAll = styled.div`
  margin-left: 32px;
  padding: 8px;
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
  const [collapsed, setCollapsed] = useState([])
  const [treeList, setTreeList] = useState()
  const [modalIsOpen, setIsOpen] = useState(false)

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

  const setReadyToPublish = () => {
    readyToPublishComponents({
      variables: {
        bookComponents: selectedRows.map(selected => ({
          id: selected.id,
          status: 'pre-published',
        })),
      },
    })
  }

  const Publish =
    selectedRows.length > 0
      ? selectedRows.every(x => x.status === 'pre-published')
      : false

  const readyToPublish =
    selectedRows.length > 0
      ? selectedRows.every(x => {
          let isReadyTopublish =
            x.status === 'preview' ||
            x.status === 'approve' ||
            x.status === 'in-review'

          if (x.fileVersions.length > 0) {
            isReadyTopublish =
              isReadyTopublish &&
              x.fileVersions[0].status !== 'error' &&
              x.fileVersions[0].status !== 'converting'
          }

          return isReadyTopublish
        })
      : false

  const showReadyToPublishModal =
    selectedRows.length > 0
      ? selectedRows.find(x => x.status === 'in-review')
      : false

  // Data and columns for Ready to publish
  const columns = [
    {
      dataKey: 'title',
      dynamicHeight: true,
      label: 'Title',
    },
    {
      dataKey: 'approved',
      label: 'Approved',
    },
    {
      dataKey: 'revise',
      label: 'Revise',
    },
    {
      dataKey: 'pending',
      label: 'Pending',
    },
  ]

  const getReviewData = () => {
    const userRoles = data?.getBook.teams.filter(
      item => item.role === 'Previewer',
    )

    const users = userRoles[0].members.filter(user => user.status === 'enabled')

    const previewers = users.map(function getUser(item) {
      return {
        id: item.user.id,
        name: `${item.user.givenName} ${item.user.surname}`,
      }
    })

    const reviewData = selectedRows.map((component, index) => {
      if (component.status === 'preview') {
        return {
          title: component.title,
          approved: 'No review requested',
          revise: '',
          pending: '',
        }
      }

      const approved = component.reviewsResponse.filter(
        item => item.decision === 'approve',
      )

      const revised = component.reviewsResponse.filter(
        item => item.decision === 'requestChanges',
      )

      const pending = component.reviewsResponse.filter(
        item => item.decision === null,
      )

      const approvedUsers = getUserList(approved, previewers)
      const pendingUsers = getUserList(pending, previewers)
      const revisedUsers = getUserList(revised, previewers)

      return {
        title: component.title,
        approved: approvedUsers,
        revise: revisedUsers,
        pending: pendingUsers,
      }
    })

    return reviewData
  }

  const getUserList = (users, previewers) => {
    let userList = ''

    for (let i = 0; i < users.length; i += 1) {
      const name = previewers.find(x => x.id === users[i].userId)?.name || ''

      if (users.length > 1 && i < users.length - 1) {
        userList += `${name}, `
      } else {
        userList += `${name} `
      }
    }

    return userList
  }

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
            itm =>
              itm.componentType !== PART &&
              itm.status !== 'converting' &&
              itm.divisionId === body.id,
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
            <BookUpload key="book_upload" book={data && data.getBook} />,
            <BookMetadata key="book_meta" book={data && data.getBook} />,
            <BookSettings key="book_settings" book={data && data.getBook} />,
            <BookTeams key="book_teams" book={data && data.getBook} />,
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
      },
      variables: { bookId },
    })
  })

  const bodysection = data?.getBook.divisions.find(x => x.label === 'body')

  const bodyTreeList =
    data && treeList && getTreeList(bodysection.bookComponents, treeList)

  if (loading || !treeList) return null
  return (
    <RootPage>
      <NavBar
        navComponents={[
          // <TextField
          //   name="search"
          //   onChange={event => setSearch({ value: event.target.value })}
          //   placeholder="search"
          //   value={search.value}
          //   width="50px!important"
          // />,
          <BookTOC key="nav_1" book={data?.getBook} />,
          <FilterButton key="nav_2" />,
        ]}
        pushRightAfter={1}
      >
        <Document format={data?.getBook.workflow} />{' '}
        <BookIcon book={data?.getBook} /> <div> {data?.getBook.title}</div>
      </NavBar>
      <Root>
        {data.getBook.divisions.map(section => [
          <Accordion
            key="acc_1"
            label={section.label.replace(/([a-z0-9])([A-Z])/g, '$1 $2')}
            headerRightComponent={
              section.label === 'body' &&
              data?.getBook?.settings.group_chapters_in_parts ? (
                <ButtonGroup>
                  <BookPart book={data.getBook} />
                  <Button
                    color={th('colorPrimaryDarker')}
                    onClick={e => {
                      e.stopPropagation()
                      setcollapseAll(!collapseAll)
                    }}
                    outline
                    size="small"
                  >
                    {collapseAll ? 'Expand all' : 'Collapse all'}
                  </Button>
                </ButtonGroup>
              ) : null
            }
            startExpanded
          >
            {section.label === 'body' && (
              <SelectAll>
                <Checkbox
                  label="Select all"
                  name="selectAll"
                  checked={selectAll}
                  onChange={ischecked => setSelectAll(ischecked)}
                />
              </SelectAll>
            )}
            <DivisionContainer
              book={data && data.getBook}
              bookComponents={getTreeList(section.bookComponents, treeList)}
              canDrag={
                data.getBook.settings?.toc?.order_chapters_by === 'manual'
              }
              key={`division${section.id}`}
              divisionId={section.id}
              divisionName={section.label}
              id={section.id}
              dragComponent={async ({
                operation,
                monitor,
                targetRow,
                moveIndex,
              }) => {
                const { returnObj } = await dragComponentFn({
                  operation,
                  monitor,
                  targetRow,
                  moveIndex,
                  client,
                  data,
                })

                // if (operation === 'moveCard' || operation === 'setCardChild') {
                //   client.writeQuery({
                //     data: cloneDeep(dataUpdate),
                //     query: query.GET_BOOK_USERS,
                //     variables: {
                //       id: data.getBook.id,
                //       input: {
                //         skip: 0,
                //         sort: { direction: 'asc', field: ['username'] },
                //         take: 10,
                //       },
                //     },
                //   })
                // }

                // console.log(operation, returnObj)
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
                    data: cloneDeep(dataUpdate),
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

                const div =
                  divisionId &&
                  data.getBook.divisions.find(x => x.id === divisionId)

                div.label !== 'body' ? (partId = null) : null

                if (correctDivision && correctPart) {
                  const dataUpdate = cloneDeep(
                    client.readQuery({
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

                  const updatedData = casheUpdate({
                    dataUpdate: dataUpdate.getBook,
                    divisionId,
                    id,
                    index: index < 0 ? 0 : index,
                    partId: partId || null,
                  })

                  client.writeQuery({
                    data: cloneDeep({ getBook: updatedData }),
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

                  updateBookComponentOrder({
                    refetchQueries: [getOperationName(query.GET_BOOK_USERS)],
                    variables: {
                      bookId: data.getBook.id,
                      divisionId,
                      ids: [id],
                      index: index < 0 ? 0 : index,
                      partId: partId || null,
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
          <Line key="line" />,
        ])}
      </Root>
      <ActionBar
        items={[
          <ConfirmPublishing
            key="1-update-book-component-status"
            book={data && data.getBook}
            bookComponents={selectedRows}
            data-test-id="update-book-component-status"
            disabled={!Publish}
          />,
          <IconButton
            key="2-update-book-component-status"
            background={th('colorPrimary')}
            data-test-id="update-book-component-status"
            disabled={!readyToPublish}
            icon="check"
            onClick={() => {
              if (showReadyToPublishModal) {
                setIsOpen(true)
              } else {
                setReadyToPublish()
              }
            }}
            primary
            size="small"
          >
            Ready to publish
          </IconButton>,
          <MoveBookComponents
            key="3-update-book-component-status"
            book={data?.getBook}
            treeList={bodyTreeList}
            bookComponents={selectedRows}
            disabled={selectedRows.length}
            setSelectedRows={setSelectedRows}
            setSelectAll={setSelectAll}
          />,
        ]}
        position="fixed"
        pushRightAfter={3}
      />
      <ReadyToPublishModal
        hideModal={() => setIsOpen(false)}
        modalIsOpen={modalIsOpen}
        setIsOpen={setIsOpen}
        confirmAction={setReadyToPublish}
        data={getReviewData() || []}
        columns={columns}
        title="Ready to publish"
      />
    </RootPage>
  )
}

export default props => (
  <DragAndDrop>
    <BookManagerPage {...props} />
  </DragAndDrop>
)
