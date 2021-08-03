/* eslint-disable react/prop-types */
import React, { useEffect, useContext, useState } from 'react'
import styled from 'styled-components'
import { useQuery, useMutation, useApolloClient } from '@apollo/client'
import { getOperationName } from '@apollo/client/utilities'
import { cloneDeep } from 'lodash'
import { useHistory, useParams } from 'react-router-dom'

import { th } from '@pubsweet/ui-toolkit'

import DivisionContainer from './DivisionContainer'
import query from '../graphql'
import CurrentUserContext from '../../../../app/userContext'
import {
  ActionBar as uiActionBar,
  BackLink,
  Button,
  DragAndDrop,
  NavBar,
  DocumentIcon,
  Line,
  SvgIcon,
  Notification,
  Checkbox,
  Accordion,
  ButtonGroup,
  Spinner,
  FixedLoader,
} from '../../../components'

import { canUploadBulk, canPublishMultiple } from '../../../common/userRights'
import { FilterButton } from '../../Filters'
import useMenu from '../../../common/useMenu'
import { ConfirmPublishing, ReadyToPublishModal } from '../BookComponent'
import {
  BookMetadata,
  BookSettings,
  BookTeams,
  BookUpload,
  BookTOC,
  MoveBookComponents,
  BookPartModal,
} from './Modals'
import {
  getTreeList,
  pushCardFn,
  dragComponentFn,
  bcListFlat,
  casheUpdate,
} from '../bookManagerFunctions'

const Root = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;
  margin-left: 20px;
  margin-right: 20px;
`

const IconWraper = styled.div`
  margin-left: ${th('gridUnit')};
  margin-right: ${th('gridUnit')};
`

const RootPage = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;
`

const Space = styled.br`
  margin-bottom: 60px;
  width: 100%;
`

const ActionBar = styled(uiActionBar)`
  bottom: 0;
  position: fixed;
  width: 100%;
`

const SelectAll = styled.div`
  border-bottom: 1px solid ${th('colorGreyLight')};
  padding: ${th('gridUnit')};
  padding-left: calc(${th('gridUnit')}*2);
`

const PART = 'part'
// eslint-disable-next-line no-unused-vars
const [WORD, PDF, XML] = ['word', 'pdf', 'xml']

const BookManagerPage = () => {
  const history = useHistory()
  const { bookId, organizationid } = useParams()
  const client = useApolloClient()

  const [selectedRows, setSelectedRows] = useState([])
  const [collapseAll, setcollapseAll] = useState(false)
  const [selectAll, setSelectAll] = useState(false)
  const [collapsed, setCollapsed] = useState([])
  const [treeList, setTreeList] = useState()
  const [modalIsOpen, setIsOpen] = useState(false)
  const [modalPartIsOpen, setPartIsOpen] = useState(false)
  const [modalValues, setModalValues] = useState({})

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

  const { data: organizationData } = useQuery(query.GET_ORGANIZATION, {
    variables: { id: organizationid },
  })

  const organization = organizationData?.getOrganisation

  const { workflow } = data?.getBook
  const { chapterIndependently } = data?.getBook.settings
  const isXML = workflow === XML
  // const isPDF = workflow === PDF

  const [updateBookComponentOrder] = useMutation(
    query.UPDATE_BOOK_COMPONENT_ORDER,
  )

  const [readyToPublishComponents] = useMutation(
    query.BOOK_COMPONENT_READY_TO_PUBLISH,
  )

  const [submitComponentsFn, { loading: isSubmiting }] = useMutation(
    query.SUBMIT_BOOK_COMPONENTS,
  )

  const setReadyToPublish = () => {
    readyToPublishComponents({
      // refetchQueries: getOperationName([query.GET_BOOK_USERS]),
      variables: {
        bookComponents: selectedRows.map(selected => ({
          id: selected.id,
          status: 'pre-published',
        })),
      },
    })

    setSelectedRows([])
  }

  const submitComponents = () => {
    submitComponentsFn({
      variables: {
        bookComponents: selectedRows.map(selected => selected.id),
      },
    }).catch(e => {
      Notification({
        title: 'Error happened while submiting',
        message: e.message,
        type: 'danger',
      })
    })
  }

  const disablePublish = row => {
    const hasPreviewLink = row.metadata.url !== '' && row.metadata.url !== null

    // if we have preview link
    if (hasPreviewLink) {
      return !data?.getBook.settings.requireApprovalPreview
        ? row?.status === 'pre-published'
        : row?.status === 'preview'
    }

    return true
  }

  const Publish =
    selectedRows.length > 0
      ? selectedRows.every(x => !disablePublish(x))
      : false

  const body = data?.getBook.divisions.find(div => div.label === 'body')

  const selectedBodyChapters =
    selectedRows.length > 0
      ? selectedRows.every(x => x.divisionId === body?.id)
      : false

  const inReviewConverting = bc => {
    if (bc.status === 'in-review') {
      return (
        [('converting', 'loading-preview')].includes(
          bc.sourceFiles[0].status,
        ) ||
        [('converting', 'loading-preview')].includes(bc.convertedFile[0].status)
      )
    }

    return false
  }

  const readyToPublish =
    selectedRows.length > 0
      ? selectedRows.every(x => {
          const allowedStatuses = ['preview', 'approve', 'in-review']

          if (x.status === 'in-review') return !inReviewConverting(x)

          return allowedStatuses.includes(x.status)
        })
      : false

  const showReadyToPublishModal =
    selectedRows?.length > 0
      ? selectedRows.filter(x => x.status === 'in-review')?.length > 0
      : false

  const { currentUser } = useContext(CurrentUserContext)
  const canUpload = canUploadBulk({ currentUser, organizationid, bookId })

  const canPublishBc = canPublishMultiple({
    currentUser,
    organizationid,
    bookId: data?.getBook.id,
    bookComponentId: selectedRows.map(x => x.id),
  })

  // Data and columns for Ready to publish
  const columns = [
    {
      dataKey: 'title',
      dynamicHeight: true,
      label: 'Title',
    },
    {
      dataKey: 'approve',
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
      item => item.role === 'previewer',
    )

    const users = userRoles[0]?.members.filter(
      user => user.status === 'enabled',
    )

    const bookPreviewers = users?.map(function getUser(item) {
      return {
        id: item.user.id,
        name: `${item.user.givenName} ${item.user.surname}`,
      }
    })

    const reviewData = selectedRows.map(component => {
      const userRolesComp = component.teams.filter(
        item => item.role === 'previewer',
      )

      const usersComp = userRolesComp[0]?.members.filter(
        user => user.status === 'enabled',
      )

      const bookCompPreviewers = usersComp?.map(function getUser(item) {
        return {
          id: item.user.id,
          name: `${item.user.givenName} ${item.user.surname}`,
        }
      })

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

      const allPreviewers = [
        ...(bookCompPreviewers || []),
        ...(bookPreviewers || []),
      ]

      const approvedUsers = getUserList(approved, allPreviewers)
      const pendingUsers = getUserList(pending, allPreviewers)
      const revisedUsers = getUserList(revised, allPreviewers)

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
          data?.getBook?.bookComponents.map(itm => {
            if (itm.componentType === PART) {
              return itm.id
            }

            return null
          }),
        ),
      )
    } else {
      setCollapsed([])
    }
  }, [collapseAll])

  useEffect(() => {
    if (selectAll) {
      setSelectedRows(
        cloneDeep(
          data?.getBook?.bookComponents.filter(
            itm =>
              itm.componentType !== PART &&
              itm.status !== 'converting' &&
              itm.divisionId === body?.id,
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
            <BackLink key="back" to={`/organizations/${organizationid}`}>
              Back to {organization?.name}
            </BackLink>,
            canUpload && (
              <BookUpload book={data && data.getBook} key="book_upload" />
            ),
            <BookMetadata book={data && data.getBook} key="book_meta" />,
            <BookSettings book={data && data.getBook} key="book_settings" />,
            <BookTeams book={data && data.getBook} key="book_teams" />,
          ],
          pushRightAfter: canUpload ? 3 : 2,
        },
        type: 'update',
      })

      const updatedSelection = selectedRows.map(item => {
        let selectedItem = item

        data.getBook.divisions.forEach(div => {
          div.bookComponents.forEach(bc => {
            if (item.id === bc.id) {
              selectedItem = bc
            }
          })
        })

        return selectedItem
      })

      setSelectedRows([...updatedSelection])
      const bcFullList = bcListFlat(data)
      setTreeList(bcFullList)
    }
  }, [JSON.stringify(data), organizationData])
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

  const bodysection = data?.getBook.divisions.find(x => x.label === 'body')

  const bodyTreeList =
    data && treeList && getTreeList(bodysection.bookComponents, treeList)

  // returns true if item fills conditions to be disabled
  const disableSubmit = item => {
    if (item.sourceFiles.length === 0) {
      return true
    }

    if (item.status === 'in-review') {
      return item.sourceFiles[0].status !== 'new-upload'
    }

    if (
      item.sourceFiles.length > 0 &&
      item.sourceFiles[0].status === 'new-upload'
    ) {
      return false
    }

    const hasOldSource =
      item.sourceFiles.length > 0
        ? item.sourceFiles[0].status !== 'new-upload'
        : false

    if (workflow !== 'pdf') {
      return hasOldSource
    }

    return hasOldSource || item.status !== 'tagging'
  }

  if (loading || !treeList) return null
  return (
    <RootPage>
      <BookPartModal
        book={data?.getBook}
        modalIsOpen={modalPartIsOpen}
        setIsOpen={setPartIsOpen}
        values={modalValues}
      />

      <NavBar
        pushRightAfter={1}
        rightComponent={[
          // <TextField
          //   name="search"
          //   onChange={event => setSearch({ value: event.target.value })}
          //   placeholder="search"
          //   value={search.value}
          //   width="50px"
          // />,
          !isXML && <BookTOC book={data?.getBook} key="nav_1" />,
          <FilterButton key="nav_2" />,
        ]}
      >
        <DocumentIcon format={data?.getBook.workflow} />

        <IconWraper>
          <SvgIcon
            name={
              workflow === 'word' || chapterIndependently
                ? 'bookWithChapters'
                : 'book'
            }
          />
        </IconWraper>

        <div> {data?.getBook.title}</div>
      </NavBar>

      <Root>
        {data.getBook.divisions.map((section, sectionIndex) => [
          <Accordion
            headerRightComponent={
              section.label === 'body' &&
              data?.getBook?.settings.group_chapters_in_parts ? (
                <ButtonGroup>
                  {!isXML && (
                    <Button
                      data-test-id="addBookPart"
                      icon="plus"
                      onClick={e => {
                        e.stopPropagation()
                        setPartIsOpen(true)
                        setModalValues({})
                      }}
                      primary
                      size="small"
                    >
                      Add Part
                    </Button>
                  )}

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
            key="acc_1"
            label={section.label.replace(/([a-z0-9])([A-Z])/g, '$1 $2')}
            startExpanded
          >
            {section.label === 'body' && (
              <SelectAll>
                <Checkbox
                  checked={selectAll}
                  label="Select all"
                  name="selectAll"
                  onClick={() => setSelectAll(!selectAll)}
                  value={selectAll}
                />
              </SelectAll>
            )}

            <DivisionContainer
              book={data && data.getBook}
              bookComponents={getTreeList(section.bookComponents, treeList)}
              canDrag={
                data.getBook.settings?.toc?.order_chapters_by === 'manual' &&
                data.getBook.workflow !== 'xml'
              }
              collapsed={collapsed}
              divisionId={section.id}
              divisionName={section.label}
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

                return returnObj
              }}
              id={section.id}
              key={`division${section.id}`}
              onRowClick={item => {
                const bookComponentUrl = `/organizations/${organizationid}/bookmanager/${bookId}/${item.bookComponentVersionId}`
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
              setCollapsedPart={setCollapsedPart}
              setPartIsOpen={setPartIsOpen}
              setPartModalValues={setModalValues}
              setSelectedRows={setSelectedRows}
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

                let idPart = partId

                if (div.label !== 'body') {
                  idPart = null
                }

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
                      index,
                      partId: idPart,
                    },
                  })
                } else {
                  if (!correctDivision) {
                    Notification({
                      type: 'warning',
                      message: 'Cant drop outside divisions',
                    })
                  }

                  if (!correctPart) {
                    Notification({
                      type: 'warning',
                      message: 'Cant drop in a chapter',
                    })
                  }
                }
              }}
            />
          </Accordion>,
          sectionIndex !== 2 ? <Line key="line" /> : '',
        ])}

        <Space />

        {isSubmiting && (
          <FixedLoader>
            <Spinner />

            <span>Submitting Files...</span>
          </FixedLoader>
        )}
      </Root>

      <ActionBar
        leftComponent={
          <ButtonGroup>
            {canPublishBc && (
              <ConfirmPublishing
                book={data?.getBook}
                bookComponents={selectedRows}
                data-test-id="update-book-component-status"
                disabled={!Publish}
                key="1-update-book-component-status"
              />
            )}

            {data?.getBook.settings.requireApprovalPreview && (
              <Button
                background={th('colorPrimary')}
                data-test-id="update-book-component-status"
                disabled={!readyToPublish}
                icon="check"
                key="2-update-book-component-status"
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
              </Button>
            )}
            <Button
              data-test-id="submit-book-component"
              disabled={
                selectedRows.length > 0
                  ? selectedRows.filter(item => !disableSubmit(item)).length !==
                    selectedRows.length
                  : true
              }
              key="submit-book-component"
              onClick={() => {
                submitComponents()
                setSelectedRows([])
              }}
              primary
              size="small"
            >
              Submit
            </Button>

            {data?.getBook?.settings.group_chapters_in_parts && !isXML ? (
              <MoveBookComponents
                book={data?.getBook}
                bookComponents={selectedRows}
                disabled={!selectedBodyChapters}
                key="3-update-book-component-status"
                setSelectAll={setSelectAll}
                setSelectedRows={setSelectedRows}
                treeList={bodyTreeList}
              />
            ) : null}
          </ButtonGroup>
        }
      />

      <ReadyToPublishModal
        columns={columns}
        confirmAction={setReadyToPublish}
        data={getReviewData() || []}
        hideModal={() => setIsOpen(false)}
        modalIsOpen={modalIsOpen}
        setIsOpen={setIsOpen}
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
