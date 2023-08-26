/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable jsx-a11y/anchor-is-valid */
/* eslint-disable react/prop-types */
import React, { useEffect, useContext, useState } from 'react'
import styled from 'styled-components'
import { useQuery, useMutation, useApolloClient } from '@apollo/client'
import { debounce } from 'lodash'
import { useHistory, useParams } from 'react-router-dom'
import cloneDeep from 'lodash/cloneDeep'
import { grid } from '@pubsweet/ui-toolkit'

import { canPublishMultiple } from '../../../common/userRights'
import query from '../graphql'
import CurrentUserContext from '../../../../app/userContext'
import ConstantsContext from '../../../../app/constantsContext'
import {
  ActionBar as uiActionBar,
  BookHeader,
  Button,
  ButtonGroup,
  DragAndDrop,
  FixedLoader,
  Notification,
  Status,
  Tabs as UITabs,
  Checkbox,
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
  dragComponentFn,
  bcListFlat,
  casheUpdate,
  bodyPartsList,
  selectedParentParts,
} from '../bookManagerFunctions'

import { Search, Select } from '../../../components/common'

import MoveComponents from '../../../components/MoveComponents'
import PermissionsGate from '../../../common/PermissionsGate'
import useGetCollections from '../../../common/useGetCollectionsList'
import DivisionWrapper from './DivisionWrapper'
import Information from '../../../components/Information'
import SearchResultList from '../Search/SearchResultList'

const Root = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;
  overflow-y: auto;
`

const RootPage = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;
`

const Tabs = styled(UITabs)`
  overflow-y: auto;
`

const TabHeaderLabel = styled.span`
  text-transform: capitalize;
`

const ActionBar = styled(uiActionBar)``

// const ActionRow = styled.div`
//   padding: ${grid(1)};
// `

const Container = styled.div`
  align-items: center;
  display: flex;
  justify-content: space-between;
`

const SearchContainer = styled.div`
  align-items: center;
  display: flex;
  margin: 4px;
`

const SearchInput = styled(Search)`
  width: 240px;
`

const ClearButton = styled(Button)`
  background-color: white;
  height: 33px;
  margin-left: 5px;
`

const SearchButton = styled(Button)`
  height: 33px;
  margin-left: ${grid(2)};
`

const StyledCheckbox = styled(Checkbox)`
  margin: 0 ${grid(2)};
`

const FiltersRow = styled.div`
  display: flex;
  justify-content: flex-start;
`

const Filter = styled(Select)`
  color: blue;
  width: 150px;

  &:not(:last-child) {
    margin-right: ${grid(1)};
  }
`

const PART = 'part'
// eslint-disable-next-line no-unused-vars
const [WORD, PDF, XML] = ['word', 'pdf', 'xml']

const BookManagerPage = ({ data, subscribeToMore }) => {
  const history = useHistory()
  const { bookId, organizationId } = useParams()
  const client = useApolloClient()
  const { s } = useContext(ConstantsContext)
  const delay = 1000

  const [confirmIsOpen, setConfirmIsOpen] = useState(false)
  const [reviewConfirmIsOpen, setReviewConfirmIsOpen] = useState(false)

  const [selectedRows, setSelectedRows] = useState([])
  const [collapseAll, setCollapseAll] = useState(false)

  const [selectAll, setSelectAll] = useState({
    frontMatter: false,
    body: false,
    backMatter: false,
  })

  const [collapsed, setCollapsed] = useState([])
  const [treeList, setTreeList] = useState()
  const [modalPartIsOpen, setPartIsOpen] = useState(false)
  const [isMoved, setIsMoved] = useState(0)

  const [modalValues, setModalValues] = useState({})
  const [bookSourceTypeModal, setBookSourceTypeModalIsOpen] = useState(false)

  const [selectedTab, setSelectedTab] = useState('body')

  const [searchOrFilterActive, setSearchOrFilterActive] = useState(
    Math.random() < 0.5,
  )

  const [queryParams /* setQueryParams */] = useState({
    filters: [],
    search: '',
  })

  const [searchValue, setSearchValue] = useState('')
  const [showFilters, setShowFilters] = useState(false)
  const [selectedStatus, setSelectedStatus] = useState([])
  const [selectedDivision, setSelectedDivision] = useState(null)

  useEffect(() => {
    if (queryParams.filters.length === 0 && queryParams.search === '') {
      setSearchOrFilterActive(false)
    } else {
      setSearchOrFilterActive(true)
    }
  }, [queryParams])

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
    // listId: divisionId,
    index,
    row: { id, partId, divisionId },
  }) => {
    const correctDivision =
      divisionId &&
      data.getBook.divisions.findIndex(x => x.id === divisionId) > -1

    const correctPart = partId
      ? data.getBook.parts.findIndex(x => x.id === partId) > -1
      : true

    const div =
      divisionId && data.getBook.divisions.find(x => x.id === divisionId)

    let idPart = partId

    if (div.label !== 'body') {
      idPart = null
    }

    if (correctDivision && correctPart) {
      try {
        const dataUpdate = cloneDeep(data)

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
      } catch (error) {
        console.error(error)
        // expected output: ReferenceError: nonExistentFunction is not defined
        // Note - error messages will vary depending on browser
      }

      updateBookComponentOrder({
        refetchQueries: [
          {
            query: GET_BOOK,
            variables: { id: bookId },
          },
        ],
        variables: {
          bookId,
          divisionId,
          ids: [id],
          index,
          partId: idPart,
        },
      })
        .catch(res => {
          console.error(res)

          Notification({
            message: 'Could not update order',
            type: 'danger',
            title: 'Error',
          })
        })
        .finally(() => {
          setIsMoved(isMoved + 1)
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

  const handleTabChange = tab => {
    setSelectedTab(tab)
    setSelectedRows([])

    setSelectAll({
      frontMatter: false,
      body: false,
      backMatter: false,
    })
  }

  const body = data?.getBook.divisions.find(div => div.label === 'body')

  const frontMatter = data?.getBook.divisions.find(
    div => div.label === 'frontMatter',
  )

  const backMatter = data?.getBook.divisions.find(
    div => div.label === 'backMatter',
  )

  const divisionsMap = {
    body,
    frontMatter,
    backMatter,
  }

  const bodyDivisionId = body?.id
  const { currentUser } = useContext(CurrentUserContext)

  const allowedStatusesToMove = [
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

  const handleSelectAllForTab = tab => {
    if (selectAll[tab]) {
      setSelectedRows([
        ...selectedRows,
        ...cloneDeep(
          data?.getBook?.bookComponents.filter(
            itm =>
              itm.componentType !== PART &&
              itm.status !== 'converting' &&
              itm.divisionId === divisionsMap[tab]?.id,
          ),
        ),
      ])
    } else {
      setSelectedRows(
        selectedRows.filter(itm => itm.divisionId !== divisionsMap[tab]?.id),
      )
    }
  }

  useEffect(() => {
    handleSelectAllForTab('frontMatter')
  }, [selectAll.frontMatter])

  useEffect(() => {
    handleSelectAllForTab('body')
  }, [selectAll.body])

  useEffect(() => {
    handleSelectAllForTab('backMatter')
  }, [selectAll.backMatter])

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
    source,
    moveIndex,
  }) => {
    const { returnObj } = await dragComponentFn({
      operation,
      monitor,
      targetRow,
      sourceRow: source,
      moveIndex,
      client,
      data,
      bookData: data?.getBook,
    })

    return returnObj
  }

  const handleRowClick = item => {
    const bookComponentUrl = `/organizations/${organizationId}/bookmanager/${bookId}/${item.bookComponentVersionId}#${item.parentId}`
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

  const showFilter = () => {
    if (showFilters) {
      setShowFilters(!showFilters)
      setSelectedStatus(null)
    } else {
      setShowFilters(!showFilters)
    }
  }

  const handelDivisionChange = selectedOption => {
    setSelectedDivision(selectedOption)
  }

  const handleSearchButtonClick = () => {
    if (selectedDivision && selectedStatus.length > 0 && searchValue !== '') {
      setSearchOrFilterActive(true)
    } else {
      setSearchOrFilterActive(false)
    }
  }

  const clearFiltersAndSearch = () => {
    setSelectedDivision(null)
    setSelectedStatus([])
    setSearchValue('')
    setSearchOrFilterActive(false)
  }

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
            <Container>
              <BookUpload book={data && data.getBook} />
              <SearchContainer>
                {showFilters && (
                  <FiltersRow>
                    {/* Division Select */}
                    <Filter
                      data-test-id="division-select"
                      isClearable
                      onChange={handelDivisionChange}
                      options={[
                        { value: 'front-matter', label: 'Front' },
                        { value: 'body', label: 'Body' },
                        { value: 'back-matter', label: 'Back' },
                      ]}
                      placeholder="Division"
                      value={selectedDivision}
                    />

                    {/* MultiSelect Status */}
                    <Filter
                      data-test-id="status-select"
                      isClearable
                      isMulti
                      onChange={selectedOptions => {
                        if (!selectedOptions) setSelectedStatus([])
                        else
                          setSelectedStatus(
                            selectedOptions.map(option => option.value),
                          )
                      }}
                      options={[
                        { value: 'new-book', label: s('status.newBook') },
                        {
                          value: 'converting',
                          label: s('status.converting'),
                        },
                        {
                          value: 'in-production',
                          label: s('status.inProduction'),
                        },
                        { value: 'tagging', label: s('status.tagging') },
                        { value: 'preview', label: s('status.preview') },
                        { value: 'in-review', label: s('status.inReview') },
                        { value: 'published', label: s('status.published') },
                        {
                          value: 'conversion-errors',
                          label: s('status.conversionErrors'),
                        },
                        {
                          value: 'loading-errors',
                          label: s('status.loadingErrors'),
                        },
                        {
                          value: 'submission-errors',
                          label: s('status.submissionErrors'),
                        },
                        {
                          value: 'failed',
                          label: s('status.failed'),
                        },
                      ]}
                      placeholder="Status"
                    />

                    {/* Last Updated */}
                    <Filter
                      data-test-id="last-update-filter"
                      isClearable
                      // onChange={}
                      // options={}
                      placeholder="Last Update"
                    />

                    {/* Last Published */}
                    <Filter
                      data-test-id="last-published-filter"
                      isClearable
                      // onChange={}
                      // options={}
                      placeholder="Last Published"
                    />
                  </FiltersRow>
                )}

                {/* Filter Checkbox */}
                <StyledCheckbox
                  checked={showFilters}
                  data-test-id="show-filter-checkbox"
                  label="Show filters"
                  onClick={() => showFilter()}
                />

                {/* Search Input */}
                <SearchInput
                  triggerSearch={debounce(v => {
                    setSearchValue(v)
                  }, delay)}
                  value={searchValue}
                />

                {/* Search Button */}
                <SearchButton
                  onClick={() => handleSearchButtonClick()}
                  status="primary"
                >
                  Search
                </SearchButton>

                {/* Clear Button */}
                <ClearButton
                  onClick={clearFiltersAndSearch}
                  outlined
                  status="primary"
                >
                  Clear
                </ClearButton>
              </SearchContainer>
            </Container>
          </PermissionsGate>
          {searchOrFilterActive ? (
            <div>
              <SearchResultList
                endIndex={0}
                loading={false}
                onClickResult={() => {}}
                searchResults={[]}
                selectedRows={[]}
                setSelectedRows={() => {}}
                sortOrder="updatedAt"
                startIndex={0}
                totalResults={0}
              />
            </div>
          ) : (
            <Tabs
              activeKey="body"
              onChangeTab={handleTabChange}
              outlined
              tabItems={data.getBook.divisions.map((section, sectionIndex) => {
                const { label } = section
                return {
                  key: label,
                  label: (
                    <TabHeaderLabel>
                      {label.replace(/([a-z0-9])([A-Z])/g, '$1 $2')}
                    </TabHeaderLabel>
                  ),
                  content: (
                    <DivisionWrapper
                      addPartFn={addPartFn}
                      allowedStatusesToMove={allowedStatusesToMove}
                      book={data?.getBook}
                      canDragItemsInDivision={canDragItemsInDivision}
                      collapseAll={collapseAll}
                      collapsed={collapsed}
                      handleCollapseAll={handleCollapseAll}
                      handleDragComponent={handleDragComponent}
                      handleRowClick={handleRowClick}
                      handleUpdateOrder={handleUpdateOrder}
                      isMoved={isMoved}
                      key={section.id}
                      section={section}
                      selectAll={selectAll}
                      selectedRows={selectedRows}
                      setCollapsedPart={setCollapsedPart}
                      setModalValues={setModalValues}
                      setPartIsOpen={setPartIsOpen}
                      setSelectAll={setSelectAll}
                      setSelectedRows={setSelectedRows}
                      showHeaderRightComponent={showHeaderRightComponent}
                      treeList={treeList}
                    />
                  ),
                }
              })}
            />
          )}
        </Root>
      </PermissionsGate>{' '}
      {publishing && <FixedLoader title="Publishing in progress..." />}
      {isSubmitting && <FixedLoader title="Submitting Files..." />}
      {updatingOrder && <FixedLoader title="Updating order" />}
      {reconvertingBc && <FixedLoader title="Reloading preview..." />}
      <ActionBar
        leftComponent={
          <ButtonGroup>
            {canPublishBc && (
              <PermissionsGate scopes={['publish-book-component']}>
                <Button
                  data-test-id="book-comp-publish"
                  disabled={
                    selectedRows.length === 0 || publishing || disablePublishBtn
                  }
                  loading={publishing}
                  onClick={handlePublish}
                  status="primary"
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
                  updatePlacement={params => {
                    updatePlacement(params)
                    setIsMoved(isMoved + 1)
                  }}
                />
              </PermissionsGate>
            )}
            {data?.getBook?.settings.toc.group_chapters_in_parts &&
              selectedTab === 'body' && (
                <PermissionsGate scopes={['repeat-book-to']}>
                  <MoveComponents
                    idDisabled={!isAllowedToRepeatChapters}
                    isLoading={loadingRepeat}
                    key="repeat-book-component"
                    listOfParts={partsList}
                    repeatChapters
                    selectedBookComponents={selectedRows}
                    updatePlacement={params => {
                      repeatChapters(params)
                      setIsMoved(isMoved + 1)
                    }}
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
