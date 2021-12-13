/* eslint-disable react/prop-types */
import React, { useEffect, useContext, useState } from 'react'
import styled from 'styled-components'
import { useQuery, useMutation, useApolloClient } from '@apollo/client'
import { cloneDeep, isEmpty } from 'lodash'
import { useHistory, useParams } from 'react-router-dom'
import { th, grid } from '@pubsweet/ui-toolkit'

import DivisionContainer from './DivisionContainer'
import query from '../graphql'
import CurrentUserContext from '../../../../app/userContext'
import {
  Accordion,
  ActionBar as uiActionBar,
  BookHeader,
  Button,
  ButtonGroup,
  Checkbox,
  DragAndDrop,
  FixedLoader,
  Line,
  Notification,
  Status,
} from '../../../components'

import { canUploadBulk, canPublishMultiple } from '../../../common/userRights'
import { FilterButton } from '../../Filters'
import { ConfirmPublishing, ConfirmReviewPublish } from '../BookComponent'
import {
  BookMetadata,
  BookSettings,
  BookTeams,
  BookUpload,
  MoveBookComponents,
  BookPartModal,
} from './Modals'
import {
  getTreeList,
  dragComponentFn,
  bcListFlat,
  casheUpdate,
} from '../bookManagerFunctions'

const Root = styled.div`
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  height: 100%;
  overflow-y: auto;
  padding: ${grid(1)} ${grid(2)} 0;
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

const ActionBar = styled(uiActionBar)``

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
  const { bookId, organizationId } = useParams()
  const client = useApolloClient()

  const [confimIsOpen, setConfimIsOpen] = useState(false)
  const [reviewConfirmIsOpen, setReviewConfirmIsOpen] = useState(false)

  const [selectedRows, setSelectedRows] = useState([])
  const [collapseAll, setcollapseAll] = useState(false)
  const [selectAll, setSelectAll] = useState(false)
  const [collapsed, setCollapsed] = useState([])
  const [treeList, setTreeList] = useState()
  const [modalPartIsOpen, setPartIsOpen] = useState(false)
  const [modalValues, setModalValues] = useState({})

  const {
    GET_BOOK_USERS,
    GET_ORGANIZATION,
    UPDATE_BOOK_COMPONENT_ORDER,
    SUBMIT_BOOK_COMPONENTS,
    BOOK_COMPONENT_PUBLISH,
    CONVERT_SUBSCRIPTION,
    RECONVERT_FILE,
  } = query

  // #region  Tree and hande data change
  const { data, loading, subscribeToMore } = useQuery(GET_BOOK_USERS, {
    variables: {
      id: bookId,
      input: {
        skip: 0,
        sort: { direction: 'asc', field: ['username'] },
        take: 10,
      },
    },
  })

  const tocComponent = data?.getBook.bookComponents.find(
    x => x.componentType === 'toc',
  )

  const { data: organizationData } = useQuery(GET_ORGANIZATION, {
    variables: { id: organizationId },
  })

  const workflow = data?.getBook.workflow
  const chapterIndependently = data?.getBook.settings.chapterIndependently

  const [updateBookComponentOrder, { loading: updateingOrder }] = useMutation(
    UPDATE_BOOK_COMPONENT_ORDER,
  )

  const [submitComponentsFn, { loading: isSubmiting }] = useMutation(
    SUBMIT_BOOK_COMPONENTS,
  )

  const [publishBookComponent, { loading: publishing }] = useMutation(
    BOOK_COMPONENT_PUBLISH,
  )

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

  const disablePublish = row => {
    // if we have preview link
    if (!isEmpty(row.metadata.url)) {
      return (
        ![
          'published',
          'in-review',
          'preview',
          'approved',
          'publish-failed',
        ].includes(row?.status) || inReviewConverting(row)
      )
    }

    return true
  }

  const DisablePublish =
    selectedRows.length > 0 &&
    selectedRows.filter(x => disablePublish(x)).length > 0

  const body = data?.getBook.divisions.find(div => div.label === 'body')
  const bodyDivisionId = body?.id

  const allowedStatusesToMove = [
    'loading-preview',
    'loading-errors',
    'preview',
    'conversion-errors',
    'publish-failed',
    'published',
  ]

  const isAllowedToMoveOne = (item, bodyDivId) =>
    item.divisionId === bodyDivId && allowedStatusesToMove.includes(item.status)

  const isAllowedToMoveChapters =
    selectedRows.length > 0 &&
    selectedRows.every(x => isAllowedToMoveOne(x, bodyDivisionId))

  const { currentUser } = useContext(CurrentUserContext)
  const canUpload = canUploadBulk({ currentUser, organizationId, bookId })

  const canPublishBc =
    canPublishMultiple({
      currentUser,
      organizationId,
      bookId: data?.getBook.id,
      bookComponentId: selectedRows.map(x => x.id),
    }) && data?.getBook.settings.approvalOrgAdminEditor

  const publishBookcompFn = selectedBookComponents => {
    return publishBookComponent({
      refetchQueries: [{ query: GET_BOOK_USERS, variables: { id: bookId } }],
      variables: {
        bookComponent: selectedBookComponents
          .filter(sel => sel.checked)
          .map(item => item.id),
      },
    })
      .then(() => {
        setConfimIsOpen(false)
        setReviewConfirmIsOpen(false)
      })
      .catch(e => {
        Notification({
          type: 'danger',
          message: e.message || "Can't publish",
          title: 'Error',
        })
      })
  }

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
          id: component.id,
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
        id: component.id,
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
      document: CONVERT_SUBSCRIPTION,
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

    if (item.status === 'tagging') {
      return false
    }

    if (
      item.sourceFiles.length > 0 &&
      (item.sourceFiles[0].status === 'new-upload' ||
        item.sourceFiles[0].status === 'failed')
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

    return hasOldSource
  }

  const showHeaderRightComponent = section =>
    section.label === 'body' &&
    data?.getBook?.settings.toc.group_chapters_in_parts

  const addPartFn = e => {
    e.stopPropagation()
    setPartIsOpen(true)
    setModalValues({})
  }

  const handleCollapseAll = e => {
    e.stopPropagation()
    setcollapseAll(!collapseAll)
  }

  const handleDragComponent = async ({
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
      bookData: data?.getBook,
    })

    return returnObj
  }

  const handleRowClick = item => {
    const bookComponentUrl = `/organizations/${organizationId}/bookmanager/${bookId}/${item.bookComponentVersionId}`
    history.push(bookComponentUrl)
  }

  // eslint-disable-next-line no-unused-vars
  const handleUpdateOrder = ({
    listId: divisionId,
    index,
    row: { id, partId },
  }) => {
    const correctDivision =
      divisionId &&
      data.getBook.divisions.findIndex(x => x.id === divisionId) > -1

    const correctPart =
      !partId ||
      (partId && data.getBook.parts.findIndex(x => x.id === partId) > -1)

    const div =
      divisionId && data.getBook.divisions.find(x => x.id === divisionId)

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
        refetchQueries: [{ query: GET_BOOK_USERS, variables: { id: bookId } }],
        variables: {
          bookId: data.getBook.id,
          divisionId,
          ids: [id],
          index,
          partId: idPart,
        },
      }).catch(res => {
        console.error(res)

        Notification({
          message: 'Could not update order',
          type: 'danger',
          title: 'Error',
        })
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
  }

  const canDragItemsInDivision =
    data.getBook.settings?.toc?.order_chapters_by === 'manual' &&
    data.getBook.workflow !== 'xml'

  const disableReloadPreview = item => {
    const { convertedFile, sourceFiles, status: thisStatus } = item

    if (
      thisStatus === 'converting' ||
      (thisStatus === 'failed' && convertedFile.length === 0)
    )
      return true

    if (convertedFile.length === 0) {
      return true
    }

    if (
      convertedFile.length > 0 &&
      (convertedFile[0].status === 'new-upload' ||
        convertedFile[0].status === 'failed')
    ) {
      return false
    }

    if (sourceFiles.length > 0 && sourceFiles[0].status === 'new-upload') {
      return true
    }

    if (inReviewConverting(item)) return true

    return [
      'submision-errors',
      'conversion-errors',
      'error',
      'converting',
      'loading-preview',
      'failed',
      'tagging',
      'publishing',
      'published',
      'new-book',
      'publish-failed',
    ].includes(thisStatus)
  }

  const [reconvertBookComponent, { loading: reconvertingBc }] = useMutation(
    RECONVERT_FILE,
  )

  const handleReloadPreview = () => {
    reconvertBookComponent({
      refetchQueries: [{ query: GET_BOOK_USERS, variables: { id: bookId } }],
      variables: {
        ids: selectedRows.map(selected => selected.id),
      },
    })
  }

  const disableReloadPreviewBtn =
    reconvertingBc ||
    isSubmiting ||
    (selectedRows.length > 0
      ? selectedRows.filter(item => !disableReloadPreview(item)).length !==
        selectedRows.length
      : true)

  const isDisabledSubmit =
    isSubmiting ||
    reconvertingBc ||
    (selectedRows.length > 0
      ? selectedRows.filter(item => !disableSubmit(item)).length !==
        selectedRows.length
      : true)

  if (loading || !treeList) return null

  return (
    <RootPage>
      <BookPartModal
        book={data?.getBook}
        modalIsOpen={modalPartIsOpen}
        setIsOpen={setPartIsOpen}
        values={modalValues}
      />

      <BookHeader
        childrenRight={
          <ButtonGroup>
            <BookMetadata book={data && data.getBook} />
            <BookSettings book={data && data.getBook} />
            <BookTeams book={data && data.getBook} />
            <Button
              data-test-id="book-toc"
              icon={<Status hideText status={tocComponent?.status} />}
              iconPosition="end"
              onClick={() => {
                const bookUrl = `/organizations/${organizationId}/bookmanager/${bookId}/toc/${tocComponent.bookComponentVersionId}`

                history.push(bookUrl)
              }}
              outlined
              separator
              status="primary"
            >
              TOC
            </Button>

            <FilterButton />
          </ButtonGroup>
        }
        title={data?.getBook.title}
        type={
          workflow === 'word' || chapterIndependently
            ? 'bookWithChapters'
            : 'book'
        }
        workflow={workflow}
      />

      <Root>
        <div>{canUpload && <BookUpload book={data && data.getBook} />}</div>

        {data.getBook.divisions.map((section, sectionIndex) => [
          <Accordion
            headerRightComponent={
              showHeaderRightComponent(section) && (
                <ButtonGroup>
                  <Button
                    data-test-id="addBookPart"
                    icon="plus"
                    onClick={addPartFn}
                    primary
                    size="small"
                  >
                    Add Part
                  </Button>

                  <Button
                    color={th('colorPrimaryDarker')}
                    onClick={handleCollapseAll}
                    outline
                    size="small"
                  >
                    {collapseAll ? 'Expand all' : 'Collapse all'}
                  </Button>
                </ButtonGroup>
              )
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
              allowedStatusesToMove={allowedStatusesToMove}
              book={data && data.getBook}
              bookComponents={getTreeList(section.bookComponents, treeList)}
              canDragItemsInDivision={canDragItemsInDivision}
              collapsed={collapsed}
              divisionId={section.id}
              divisionName={section.label}
              dragComponent={handleDragComponent}
              id={section.id}
              key={`division${section.id}`}
              onRowClick={item => handleRowClick(item)}
              rootComponents={getTreeList(section.bookComponents, treeList)}
              selectedRows={selectedRows}
              setCollapsedPart={setCollapsedPart}
              setPartIsOpen={setPartIsOpen}
              setPartModalValues={setModalValues}
              setSelectedRows={setSelectedRows}
              testId={section.label}
              updateOrder={handleUpdateOrder}
            />
          </Accordion>,
          sectionIndex !== 2 ? <Line key="line" /> : '',
        ])}
        <Space />

        {publishing && <FixedLoader title="Publishing in progress..." />}
        {isSubmiting && <FixedLoader title="Submitting Files..." />}
        {updateingOrder && <FixedLoader title="Updating order" />}
        {reconvertingBc && <FixedLoader title="Reloading preview..." />}
        {/*  todo: should we remove this?  */}
      </Root>

      <ActionBar
        leftComponent={
          <ButtonGroup>
            {canPublishBc && (
              <Button
                dataTestId="book-comp-publish"
                disabled={
                  selectedRows.length === 0 || publishing || DisablePublish
                }
                loading={publishing}
                onClick={() => {
                  data?.getBook.settings.approvalPreviewer
                    ? setReviewConfirmIsOpen(true)
                    : setConfimIsOpen(true)
                }}
                status="primary"
              >
                {publishing ? 'Publishing...' : 'Publish'}
              </Button>
            )}
            <Button
              data-test-id="reload-preview-book-components"
              disabled={disableReloadPreviewBtn}
              key="reload-preview-book-components"
              loading={reconvertingBc}
              onClick={handleReloadPreview}
              primary
            >
              Reload preview
            </Button>
            <Button
              data-test-id="submit-book-component"
              disabled={isDisabledSubmit}
              key="submit-book-component"
              loading={isSubmiting}
              onClick={() => {
                submitComponents()
                setSelectedRows([])
              }}
              primary
            >
              Submit
            </Button>

            {data?.getBook?.settings.toc.group_chapters_in_parts && (
              <MoveBookComponents
                book={data?.getBook}
                bookComponents={selectedRows}
                disabled={!isAllowedToMoveChapters}
                key="3-update-book-component-status"
                setSelectAll={setSelectAll}
                setSelectedRows={setSelectedRows}
                treeList={bodyTreeList}
              />
            )}
          </ButtonGroup>
        }
      />

      <ConfirmReviewPublish
        data={getReviewData() || []}
        hasTitle
        modalIsOpen={reviewConfirmIsOpen}
        publishBookComponent={publishBookcompFn}
        publishing={publishing}
        setIsOpen={setReviewConfirmIsOpen}
      />
      <ConfirmPublishing
        bookComponents={selectedRows}
        modalIsOpen={confimIsOpen}
        publishBookComponent={publishBookcompFn}
        publishing={publishing}
        setIsOpen={setConfimIsOpen}
      />
    </RootPage>
  )
}

export default props => (
  <DragAndDrop>
    <BookManagerPage {...props} />
  </DragAndDrop>
)
