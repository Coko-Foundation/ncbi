/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable jsx-a11y/anchor-is-valid */
/* eslint-disable react/prop-types */
import React, { useEffect, useContext, useState } from 'react'
import styled from 'styled-components'
import { useQuery, useMutation, useApolloClient } from '@apollo/client'
import { useHistory, useParams } from 'react-router-dom'
import cloneDeep from 'lodash/cloneDeep'
import { th, grid } from '@pubsweet/ui-toolkit'

import { canPublishMultiple } from '../../../common/userRights'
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

import {
  disableReloadPreview,
  disabledSubmit,
  disablePublish,
} from '../../../common/statusActions'

import { FilterButton } from '../../Filters'
import { ConfirmPublishing, ConfirmReviewPublish } from '../BookComponent'
import {
  BookMetadata,
  BookSettings,
  BookTeams,
  BookUpload,
  BookPartModal,
} from './Modals'
import {
  getTreeList,
  dragComponentFn,
  bcListFlat,
  casheUpdate,
  bodyPartsList,
  selectedParentParts,
} from '../bookManagerFunctions'

import MoveComponents from '../../../components/MoveComponents'
import PermissionsGate from '../../../common/PermissionsGate'
import useGetCollections from '../../../common/useGetCollectionsList'

import Information from '../../../components/Information'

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

const BookManagerPage = ({ data, subscribeToMore }) => {
  const history = useHistory()
  const { bookId, organizationId } = useParams()
  const client = useApolloClient()

  const [confirmIsOpen, setConfirmIsOpen] = useState(false)
  const [reviewConfirmIsOpen, setReviewConfirmIsOpen] = useState(false)

  const [selectedRows, setSelectedRows] = useState([])
  const [collapseAll, setCollapseAll] = useState(false)
  const [selectAll, setSelectAll] = useState(false)
  const [collapsed, setCollapsed] = useState([])
  const [treeList, setTreeList] = useState()
  const [modalPartIsOpen, setPartIsOpen] = useState(false)
  const [modalValues, setModalValues] = useState({})
  const [bookSourceTypeModal, setBookSourceTypeModalIsOpen] = useState(false)

  const [indexes, setIndexes] = useState(null)
  const [currentIndex, setCurrentIndex] = useState(null)

  const {
    GET_BOOK,
    GET_ORGANIZATION,
    SUBMIT_BOOK_COMPONENTS,
    BOOK_COMPONENT_PUBLISH,
    CONVERT_SUBSCRIPTION,
    RECONVERT_FILE,
    UPDATE_BOOK_COMPONENT_ORDER,
    REPEAT_BOOK_COMPONENT,
  } = query

  const tocComponent = data?.getBook.toc

  const chapterProcessedSourceType = data?.getBook?.collection
    ? !!data?.getBook?.collection?.metadata?.chapterProcessedSourceType
    : !!data?.getBook?.metadata?.sourceType

  const { data: organizationData, loading: organizationLoading } = useQuery(
    GET_ORGANIZATION,
    {
      variables: { id: organizationId },
    },
  )

  const differentOrganizations =
    organizationId !== data?.getBook.organisation.id

  const { data: bookOrganization } = useQuery(GET_ORGANIZATION, {
    variables: { id: data?.getBook.organisation.id },
    skip: !differentOrganizations,
  })

  const organization = organizationData?.getOrganisation

  const collectionOptions = useGetCollections({
    organization,
    bookOrganization: bookOrganization?.getOrganisation,
    differentOrganizations,
  })

  const workflow = data?.getBook.workflow
  const chapterIndependently = data?.getBook.settings.chapterIndependently

  const [updateBookComponentOrder, { loading: updatingOrder }] = useMutation(
    UPDATE_BOOK_COMPONENT_ORDER,
  )

  const [repeatBookComponent, { loading: loadingRepeat }] = useMutation(
    REPEAT_BOOK_COMPONENT,
  )

  const [submitComponentsFn, { loading: isSubmitting }] = useMutation(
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
        title: 'Error happened while submitting',
        message: e.message,
        type: 'danger',
      })
    })
  }

  const publishBookcompFn = selectedBookComponents => {
    return publishBookComponent({
      refetchQueries: [{ query: GET_BOOK, variables: { id: bookId } }],
      variables: {
        bookComponent: selectedBookComponents
          .filter(sel => sel.checked)
          .map(item => item.id),
      },
    })
      .then(() => {
        setConfirmIsOpen(false)
        setReviewConfirmIsOpen(false)
        setSelectedRows([])
      })
      .catch(e => {
        Notification({
          type: 'danger',
          message: e.message || "Can't publish",
          title: 'Error',
        })
      })
  }

  const [reconvertBookComponent, { loading: reconvertingBc }] = useMutation(
    RECONVERT_FILE,
  )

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
        refetchQueries: [{ query: GET_BOOK, variables: { id: bookId } }],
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

  const handleReloadPreview = () => {
    if (chapterProcessedSourceType) {
      reconvertBookComponent({
        refetchQueries: [{ query: GET_BOOK, variables: { id: bookId } }],
        variables: {
          ids: selectedRows.map(selected => selected.id),
        },
      })
    } else {
      setBookSourceTypeModalIsOpen(true)
    }
  }

  const handleSubmit = () => {
    if (chapterProcessedSourceType) {
      submitComponents()
      setSelectedRows([])
    } else {
      setBookSourceTypeModalIsOpen(true)
    }
  }

  const handlePublish = () => {
    if (chapterProcessedSourceType) {
      data?.getBook.settings.approvalPreviewer
        ? setReviewConfirmIsOpen(true)
        : setConfirmIsOpen(true)
    } else {
      setBookSourceTypeModalIsOpen(true)
    }
  }

  const body = data?.getBook.divisions.find(div => div.label === 'body')
  const bodyDivisionId = body?.id
  const { currentUser } = useContext(CurrentUserContext)

  const allowedStatusesToMove = [
    'new-upload', // todo: remove this line
    'loading-preview',
    'loading-errors',
    'preview',
    'conversion-errors',
    'publish-failed',
    'published',
  ]

  const disablePublishBtn =
    selectedRows.length > 0 &&
    selectedRows.filter(x =>
      disablePublish({
        url: x.metadata.url,
        status: x.status,
        sourceFiles: x.sourceFiles,
        convertedFile: x.convertedFile,
      }),
    ).length > 0

  const selectedRowsCounter = selectedRows.length

  const disableReloadPreviewBtn =
    reconvertingBc ||
    isSubmitting ||
    (selectedRowsCounter > 0
      ? selectedRows.filter(item => !disableReloadPreview(item)).length !==
        selectedRowsCounter
      : true)

  const isDisabledSubmit =
    isSubmitting ||
    reconvertingBc ||
    (selectedRowsCounter > 0
      ? selectedRows.filter(item => !disabledSubmit(item)).length !==
        selectedRowsCounter
      : true)

  const isAllowedToMoveOne = (item, bodyDivId) =>
    item.divisionId === bodyDivId && allowedStatusesToMove.includes(item.status)

  const isAllowedToMoveChapters =
    selectedRows.length > 0 &&
    selectedRows.every(x => isAllowedToMoveOne(x, bodyDivisionId))

  const parentParts = selectedParentParts({
    book: data?.getBook,
    bookComponentId: selectedRows.length === 1 && selectedRows[0].id,
  })

  const isAllowedToRepeatChapters =
    selectedRows.length === 1 &&
    isAllowedToMoveChapters &&
    parentParts.length > 0

  const canPublishBc =
    canPublishMultiple({
      currentUser,
      organizationId,
      bookId: data?.getBook.id,
      bookComponentId: selectedRows.map(x => x.id),
    }) && data?.getBook.settings.approvalOrgAdminEditor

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
    if (indexes && indexes.length > 0) {
      setCurrentIndex(indexes[0])
    } else {
      setCurrentIndex(null)
    }
  }, [JSON.stringify(indexes)])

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

  const partsList = data?.getBook && bodyPartsList(data?.getBook)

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
    setCollapseAll(!collapseAll)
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
    const bookComponentUrl = item.parent
      ? `/organizations/${organizationId}/bookmanager/${bookId}/part/${item.parent}/${item.bookComponentVersionId}`
      : `/organizations/${organizationId}/bookmanager/${bookId}/${item.bookComponentVersionId}`

    history.push(bookComponentUrl)
  }

  const canDragItemsInDivision =
    data?.getBook?.settings?.toc?.order_chapters_by === 'manual'

  const updatePlacement = ({ selectedBookComponents, selectedParts }) => {
    const finalPostObject = {
      bookId: data?.getBook.id,
      divisionId: bodyDivisionId,
      ids: selectedBookComponents.map(x => x.id),
      index: 0,
      partId: selectedParts.includes(bodyDivisionId) ? null : selectedParts[0],
    }

    return updateBookComponentOrder({
      refetchQueries: [{ query: GET_BOOK, variables: { id: bookId } }],
      variables: finalPostObject,
    })
      .catch(res => {
        console.error(res)

        Notification({
          message: 'Could not update',
          type: 'danger',
          title: 'Error',
        })
      })
      .then(() => {
        setSelectedRows([])
      })
  }

  const repeatChapters = ({ selectedBookComponents, selectedParts }) => {
    const finalPostObject = {
      bookId: data?.getBook.id,
      componentId: selectedBookComponents[0].id,
      partIds: selectedParts,
    }

    return repeatBookComponent({
      refetchQueries: [{ query: GET_BOOK, variables: { id: bookId } }],
      variables: finalPostObject,
    }).catch(res => {
      console.error(res)

      Notification({
        message: 'Could not update',
        type: 'danger',
        title: 'Error',
      })
    })
  }

  if (!treeList) return null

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
            <PermissionsGate scopes={['view-book-metadata']}>
              <BookMetadata book={data && data.getBook} />
            </PermissionsGate>

            <PermissionsGate scopes={['view-book-settings']}>
              <BookSettings
                book={data && data.getBook}
                collectionOptions={collectionOptions}
                loading={organizationLoading}
              />
            </PermissionsGate>

            <PermissionsGate scopes={['view-book-team']}>
              <BookTeams book={data && data.getBook} />
            </PermissionsGate>

            <PermissionsGate scopes={['view-book-toc']}>
              <Button
                data-test-id="book-toc"
                icon={<Status hideText status={tocComponent?.status} />}
                iconPosition="end"
                onClick={() => {
                  const bookUrl = `/organizations/${organizationId}/bookmanager/${bookId}/toc/${tocComponent?.id}`

                  history.push(bookUrl)
                }}
                outlined
                separator
                status="primary"
              >
                TOC
              </Button>
            </PermissionsGate>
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
      <PermissionsGate scopes={['view-book']} showPermissionInfo>
        <Root>
          <PermissionsGate scopes={['upload-bulk-chapters']}>
            <div>
              <BookUpload book={data && data.getBook} />
            </div>
          </PermissionsGate>
          {data.getBook.divisions.map((section, sectionIndex) => [
            <Accordion
              currentIndex={currentIndex}
              getTreeList={getTreeList}
              headerRightComponent={
                showHeaderRightComponent(section) && (
                  <ButtonGroup>
                    <PermissionsGate scopes={['add-part']}>
                      <Button
                        data-test-id="addBookPart"
                        icon="plus"
                        onClick={addPartFn}
                        primary
                        size="small"
                      >
                        Add Part
                      </Button>
                    </PermissionsGate>
                    <Button
                      color="colorPrimaryDarker"
                      onClick={handleCollapseAll}
                      outline
                      size="small"
                    >
                      {collapseAll ? 'Expand all' : 'Collapse all'}
                    </Button>
                  </ButtonGroup>
                )
              }
              indexes={indexes}
              key="acc_1"
              label={section.label.replace(/([a-z0-9])([A-Z])/g, '$1 $2')}
              section={section}
              setCurrentIndex={setCurrentIndex}
              setIndexes={setIndexes}
              startExpanded
              treeList={treeList}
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
              <a
                onClick={() => {
                  const inx = indexes.findIndex(i => i === currentIndex)
                  setCurrentIndex(indexes[inx - 1])
                }}
              >
                &gt;
              </a>
              <SearchBar
                onChange={e => {
                  if (e.target.value === '') {
                    setIndexes([])
                  } else {
                    setIndexes(
                      getTreeList(section.bookComponents, treeList)
                        .map((el, i) => {
                          if (JSON.stringify(el).includes(e.target.value)) {
                            return i
                          }

                          return null
                        })
                        .filter(x => x),
                    )
                  }
                }}
              />
              <a
                onClick={() => {
                  const inx = indexes.findIndex(i => i === currentIndex)
                  setCurrentIndex(indexes[inx + 1])
                }}
              >
                &lt;
              </a>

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
                index={currentIndex}
                key={`division${section.id}`}
                onRowClick={item => handleRowClick(item)}
                rootComponents={getTreeList(
                  section.bookComponents,
                  treeList,
                ).filter(r => r)}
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
          {isSubmitting && <FixedLoader title="Submitting Files..." />}
          {updatingOrder && <FixedLoader title="Updating order" />}
          {reconvertingBc && <FixedLoader title="Reloading preview..." />}
          {/*  todo: should we remove this?  */}
        </Root>
      </PermissionsGate>
      <ActionBar
        leftComponent={
          <ButtonGroup>
            {canPublishBc && (
              <PermissionsGate scopes={['publish-book-component']}>
                <Button
                  disabled={
                    selectedRows.length === 0 || publishing || disablePublishBtn
                  }
                  loading={publishing}
                  onClick={handlePublish}
                  status="primary"
                  testId="book-comp-publish"
                >
                  {publishing ? 'Publishing...' : 'Publish'}
                </Button>
              </PermissionsGate>
            )}

            <Information
              hideModal={() => setBookSourceTypeModalIsOpen(false)}
              isOpen={bookSourceTypeModal}
              title="Complete the required 'Book Source type' field in the Book Metadata, and then come back to this action."
              type="warning"
            />

            <PermissionsGate scopes={['book-reload-preview']}>
              <Button
                data-test-id="reload-preview-book-components"
                disabled={disableReloadPreviewBtn || publishing}
                key="reload-preview-book-components"
                loading={reconvertingBc}
                onClick={handleReloadPreview}
                primary
              >
                Reload preview
              </Button>
            </PermissionsGate>

            <PermissionsGate scopes={['view-book-component-submit']}>
              <Button
                data-test-id="submit-book-component"
                disabled={isDisabledSubmit}
                key="submit-book-component"
                loading={isSubmitting}
                onClick={() => handleSubmit()}
                primary
              >
                Submit
              </Button>
            </PermissionsGate>

            {data?.getBook?.settings.toc.group_chapters_in_parts && (
              <PermissionsGate scopes={['move-book-to']}>
                <MoveComponents
                  bodyId={bodyDivisionId}
                  idDisabled={!isAllowedToMoveChapters}
                  isLoading={updatingOrder}
                  key="move-book-component"
                  listOfParts={partsList}
                  selectedBookComponents={selectedRows}
                  updatePlacement={updatePlacement}
                />
              </PermissionsGate>
            )}
            {data?.getBook?.settings.toc.group_chapters_in_parts && (
              <PermissionsGate scopes={['repeat-book-to']}>
                <MoveComponents
                  idDisabled={!isAllowedToRepeatChapters}
                  isLoading={loadingRepeat}
                  key="repeat-book-component"
                  listOfParts={partsList}
                  repeatChapters
                  selectedBookComponents={selectedRows}
                  updatePlacement={repeatChapters}
                />
              </PermissionsGate>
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
        modalIsOpen={confirmIsOpen}
        publishBookComponent={publishBookcompFn}
        publishing={publishing}
        setIsOpen={setConfirmIsOpen}
      />
    </RootPage>
  )
}

export default props => (
  <DragAndDrop>
    <BookManagerPage {...props} />
  </DragAndDrop>
)

const SearchBar = ({ onChange }) => {
  return (
    <input
      id="header-search"
      name=""
      onChange={onChange}
      placeholder="Search"
      type="text"
    />
  )
}
