/* eslint-disable react/prop-types */
import React, { useEffect, useState } from 'react'
import styled from 'styled-components'
import { useQuery, useMutation, useApolloClient } from '@apollo/client'
import { useHistory, useParams } from 'react-router-dom'
import cloneDeep from 'lodash/cloneDeep'
import { th, grid } from '@pubsweet/ui-toolkit'

import DivisionContainer from './DivisionContainer'
import query from '../graphql'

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

import { FilterButton } from '../../Filters'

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
} from '../bookManagerFunctions'

import PermissionsGate from '../../../common/PermissionsGate'
import useGetCollections from '../../../common/useGetCollectionsList'

import SubmitButtonChange from './SubmitButton'
import ReloadPreviewButtonChange from './ReloadPreviewButton'
// import PublishButtonChange from './PublishButton'
import MoveComponentChange from './MoveComponent'
// eslint-disable-next-line import/no-named-as-default
import SelectContext from './SelectContext'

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

  const [collapseAll, setCollapseAll] = useState(false)
  const [selectAll, setSelectAll] = useState(false)
  const [collapsed, setCollapsed] = useState([])
  const [treeList, setTreeList] = useState()
  const [modalPartIsOpen, setPartIsOpen] = useState(false)
  const [modalValues, setModalValues] = useState({})

  const {
    GET_BOOK,
    GET_ORGANIZATION,
    CONVERT_SUBSCRIPTION,
    UPDATE_BOOK_COMPONENT_ORDER,
  } = query

  // #region  Tree and hande data change
  const { data, loading, subscribeToMore } = useQuery(GET_BOOK, {
    variables: {
      id: bookId,
      input: {
        skip: 0,
        sort: { direction: 'asc', field: ['username'] },
        take: 10,
      },
    },
  })

  const tocComponent = data?.getBook.toc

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

  // const body = data?.getBook.divisions.find(div => div.label === 'body')

  const allowedStatusesToMove = [
    'loading-preview',
    'loading-errors',
    'preview',
    'conversion-errors',
    'publish-failed',
    'published',
  ]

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

  // useEffect(() => {
  //   if (selectAll) {
  //     setSelectedRows(
  //       cloneDeep(
  //         data?.getBook?.bookComponents.filter(
  //           itm =>
  //             itm.componentType !== PART &&
  //             itm.status !== 'converting' &&
  //             itm.divisionId === body?.id,
  //         ),
  //       ),
  //     )
  //   } else {
  //     setSelectedRows([])
  //   }
  // }, [selectAll])

  useEffect(() => {
    if (data && data.getBook) {
      // const updatedSelection = selectedRows.map(item => {
      //   let selectedItem = item

      //   data.getBook.divisions.forEach(div => {
      //     div.bookComponents.forEach(bc => {
      //       if (item.id === bc.id) {
      //         selectedItem = bc
      //       }
      //     })
      //   })

      //   return selectedItem
      // })

      // setSelectedRows([...updatedSelection])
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
    data.getBook.settings?.toc?.order_chapters_by === 'manual'

  if (loading || !treeList) return null

  return (
    <SelectContext>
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
                  loading={loading || organizationLoading}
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
                  setCollapsedPart={setCollapsedPart}
                  setPartIsOpen={setPartIsOpen}
                  setPartModalValues={setModalValues}
                  testId={section.label}
                  updateOrder={handleUpdateOrder}
                />
              </Accordion>,
              sectionIndex !== 2 ? <Line key="line" /> : '',
            ])}
            <Space />
            {updatingOrder && <FixedLoader title="Updating order" />}

            {/*  todo: should we remove this?  */}
          </Root>
        </PermissionsGate>
        <ActionBar
          leftComponent={
            <ButtonGroup>
              {/* <PublishButtonChange
                bookId={bookId}
                organizationId={organizationId}
              /> */}
              <PermissionsGate scopes={['book-reload-preview']}>
                <ReloadPreviewButtonChange bookId={bookId} />
              </PermissionsGate>

              <PermissionsGate scopes={['view-book-component-submit']}>
                <SubmitButtonChange />
              </PermissionsGate>

              <MoveComponentChange book={data?.getBook} />
            </ButtonGroup>
          }
        />
      </RootPage>
    </SelectContext>
  )
}

export default props => (
  <DragAndDrop>
    <BookManagerPage {...props} />
  </DragAndDrop>
)
