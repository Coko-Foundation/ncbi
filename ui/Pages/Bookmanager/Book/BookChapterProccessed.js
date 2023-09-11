/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable jsx-a11y/anchor-is-valid */
/* eslint-disable react/prop-types */
/* eslint-disable no-console */
import React, { useEffect, useContext, useState } from 'react'
import styled from 'styled-components'
import { useQuery, useMutation, useApolloClient } from '@apollo/client'
import { useHistory, useParams } from 'react-router-dom'
import cloneDeep from 'lodash/cloneDeep'
import { grid } from '@pubsweet/ui-toolkit'
import moment from 'moment-timezone'

import { canPublishMultiple } from '../../../common/userRights'
import query from '../graphql'
import CurrentUserContext from '../../../../app/userContext'
import ConstantsContext from '../../../../app/constantsContext'
import {
  ActionBar as uiActionBar,
  BookHeader,
  Button,
  ButtonGroup,
  Checkbox,
  DragAndDrop,
  FixedLoader,
  Notification,
  Select,
  Status,
  Tabs as UITabs,
  Pagination,
} from '../../../components'
import Search from '../../../components/common/Search'

import {
  disableReloadPreview,
  disabledSubmit,
  disablePublish,
} from '../../../common/statusActions'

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
  //   casheUpdate,
  //   bodyPartsList,
  selectedParentParts,
} from '../bookManagerFunctions'

import MoveComponents from '../../../components/MoveComponents'
import PermissionsGate from '../../../common/PermissionsGate'
import useGetCollections from '../../../common/useGetCollectionsList'
import DivisionWrapper from './DivisionWrapper'
import Information from '../../../components/Information'
import SearchResultList from '../Search/SearchResultList'
import DateRangePicker from '../../../components/common/DateRangePicker'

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

const ActionRow = styled.div`
  padding: ${grid(1)};
`

const SearchInput = styled(Search)`
  width: 240px;
`

const ClearButton = styled(Button)`
  margin: 0;
`

const SearchButton = styled(Button)``

const StyledCheckbox = styled(Checkbox)`
  margin: 0 ${grid(2)};
`

const BookManagerActions = styled.div`
  align-items: center;
  display: flex;
  gap: ${grid(2)};
  justify-content: space-between;
  padding-right: ${grid(2)};
`

const FilterSearchGroup = styled.div`
  display: flex;
  gap: ${grid(0.5)};
  height: 34px;
  justify-content: flex-end;
`

const StyledSelect = styled(Select)`
  width: 120px;

  .select__value-container {
    flex-wrap: nowrap;
  }

  .select__control {
    background-color: ${({ selected }) =>
      selected ? '#eaf3ff' : 'transparent'};
    flex-wrap: no-wrap;
  }
`

const PART = 'part'
// eslint-disable-next-line no-unused-vars
const [WORD, PDF, XML] = ['word', 'pdf', 'xml']

const BookManagerPage = ({
  activeTab,
  appliedSearchQueryParams,
  currentPages,
  data,
  loadingSearchResults,
  moveLoading,
  onAfterSearchAction,
  onCloseMoveModal,
  onMoveAbove,
  onMoveBelow,
  onMoveInsidePart,
  onMoveSearch,
  onPageChange,
  onSkipEntriesChange,
  onTabChange,
  pageSize,
  refetch,
  searchBookComponents,
  searchBookComponentsData,
  searchMoveComponentsData,
  searchMoveComponentsLoading,
  searchQueryParams,
  setAppliedSearchQueryParams,
  setSearchCriteria,
  setSearchQueryParams,
  setShowingSearch,
  skipEntries,
  subscribeToMore,
  totalRecords,
}) => {
  const history = useHistory()
  const { bookId, organizationId } = useParams()
  const client = useApolloClient()

  const [confirmIsOpen, setConfirmIsOpen] = useState(false)
  const [reviewConfirmIsOpen, setReviewConfirmIsOpen] = useState(false)

  const [selectedRows, setSelectedRows] = useState([])
  const [collapseAll, setCollapseAll] = useState(true)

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

  const [searchOrFilterActive, setSearchOrFilterActive] = useState()

  const [showFilters, setShowFilters] = useState(false)

  const { s } = useContext(ConstantsContext)

  const divisionFilterLabels = {
    frontMatter: 'Front',
    body: 'Body',
    backMatter: 'Back',
  }

  const [filters, setFilters] = useState([
    {
      name: 'division',
      component: StyledSelect,
      'data-test-id': 'division-select',
      isClearable: true,
      options: data.getBook.results.divisions.map(division => ({
        value: division.id,
        label: divisionFilterLabels[division.label],
      })),
      placeholder: 'Division',
      selected: !!searchQueryParams.filters.find(f => f.name === 'division')
        ?.value,
    },
    {
      name: 'status',
      component: StyledSelect,
      'data-test-id': 'status-select',
      isClearable: true,
      isMulti: true,
      options: [
        { value: 'new-upload', label: s('status.newUpload') },
        {
          value: 'converting',
          label: s('status.converting'),
        },
        { value: 'tagging', label: s('status.tagging') },
        { value: 'preview', label: s('status.preview') },
        { value: 'published', label: s('status.published') },
        { value: 'publishing', label: s('status.publishing') },
        {
          value: 'loading-preview',
          label: s('bookComponent.status.loading-preview'),
        },
        {
          value: 'conversion-errors',
          label: s('status.conversionErrors'),
        },
        {
          value: 'failed',
          label: s('status.failed'),
        },
        {
          value: 'loading-errors',
          label: s('status.loadingErrors'),
        },
        {
          value: 'tagging-errors',
          label: s('status.taggingErrors'),
        },
      ],
      placeholder: 'Status',
      selected: !!searchQueryParams.filters.find(f => f.name === 'status')
        ?.value,
    },
    {
      name: 'lastUpdated',
      component: DateRangePicker,
      label: 'Last updated',
      dateFormat: 'yyyy-MM-dd',
    },
    {
      name: 'lastPublished',
      component: DateRangePicker,
      label: 'Last published',
      dateFormat: 'yyyy-MM-dd',
    },
  ])

  const {
    GET_BOOK,
    GET_ORGANIZATION,
    SUBMIT_BOOK_COMPONENTS,
    BOOK_COMPONENT_PUBLISH,
    CONVERT_SUBSCRIPTION,
    OBJECT_UPDATE_SUBSCRIPTION,
    RECONVERT_FILE,
    UPDATE_BOOK_COMPONENT_ORDER,
    REPEAT_BOOK_COMPONENT,
    SEARCH_BOOK_COMPONENTS,
  } = query

  const tocComponent = data?.getBook.results.toc

  const chapterProcessedSourceType = data?.getBook.results?.collection
    ? !!data?.getBook.results?.collection?.metadata?.chapterProcessedSourceType
    : !!data?.getBook.results?.metadata?.sourceType

  const { data: organizationData, loading: organizationLoading } = useQuery(
    GET_ORGANIZATION,
    {
      variables: { id: organizationId },
    },
  )

  const searchResults = searchBookComponentsData?.searchBookComponents

  const differentOrganizations =
    organizationId !== data?.getBook.results.organisation.id

  const { data: bookOrganization } = useQuery(GET_ORGANIZATION, {
    variables: { id: data?.getBook.results.organisation.id },
    skip: !differentOrganizations,
  })

  const organization = organizationData?.getOrganisation

  const collectionOptions = useGetCollections({
    organization,
    bookOrganization: bookOrganization?.getOrganisation,
    differentOrganizations,
  })

  const workflow = data?.getBook.results.workflow

  const chapterIndependently =
    data?.getBook.results.settings.chapterIndependently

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
    })
      .then(() => {
        if (searchOrFilterActive) onAfterSearchAction()
      })
      .catch(e => {
        Notification({
          title: 'Error happened while submitting',
          message: e.message,
          type: 'danger',
        })
      })
  }

  const publishBookcompFn = selectedBookComponents => {
    return publishBookComponent({
      refetchQueries: [
        {
          query: GET_BOOK,
          variables: {
            id: bookId,
            divisionLabel: activeTab,
            skip: skipEntries,
            take: pageSize,
          },
        },
      ],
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
        if (searchOrFilterActive) onAfterSearchAction()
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
      data.getBook.results.divisions.findIndex(x => x.id === divisionId) > -1

    const correctPart = partId
      ? data.getBook.results.parts.findIndex(x => x.id === partId) > -1
      : true

    const div =
      divisionId &&
      data.getBook.results.divisions.find(x => x.id === divisionId)

    let idPart = partId

    if (div.label !== 'body') {
      idPart = null
    }

    if (correctDivision && correctPart) {
      //   try {
      //     const dataUpdate = cloneDeep(data)

      //     const updatedData = casheUpdate({
      //       dataUpdate: dataUpdate.getBook.results,
      //       divisionId,
      //       id,
      //       index: index < 0 ? 0 : index,
      //       partId: partId || null,
      //     })

      //     client.writeQuery({
      //       data: cloneDeep({ getBook: updatedData }),
      //       query: query.GET_BOOK_USERS,
      //       variables: {
      //         id: data.getBook.id,
      //         input: {
      //           skip: 0,
      //           sort: { direction: 'asc', field: ['username'] },
      //           take: 10,
      //         },
      //       },
      //     })
      //   } catch (error) {
      //     console.error(error)
      //     // expected output: ReferenceError: nonExistentFunction is not defined
      //     // Note - error messages will vary depending on browser
      //   }

      updateBookComponentOrder({
        refetchQueries: [
          {
            query: GET_BOOK,
            variables: {
              id: bookId,
              divisionLabel: activeTab,
              skip: skipEntries,
              take: pageSize,
            },
          },
          //   'BookManagerPage_getBook',
        ],
        variables: {
          bookId,
          divisionId,
          ids: [id],
          index: index + skipEntries,
          partId: idPart,
        },
      })
        .then(() => {
          if (searchOrFilterActive) onAfterSearchAction()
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
        refetchQueries: [
          {
            query: GET_BOOK,
            variables: {
              id: bookId,
              divisionLabel: activeTab,
              skip: skipEntries,
              take: pageSize,
            },
          },
        ],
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
      setSelectAll({ ...selectAll, [activeTab]: false })
    } else {
      setBookSourceTypeModalIsOpen(true)
    }
  }

  const handlePublish = () => {
    if (chapterProcessedSourceType) {
      data?.getBook.results.settings.approvalPreviewer
        ? setReviewConfirmIsOpen(true)
        : setConfirmIsOpen(true)
    } else {
      setBookSourceTypeModalIsOpen(true)
    }
  }

  const handleTabChange = async selectedTab => {
    setSelectedRows([])

    setSelectAll({
      frontMatter: false,
      body: false,
      backMatter: false,
    })

    onTabChange(selectedTab)
  }

  const handlePageChange = async page => {
    setSelectedRows([])

    setSelectAll({
      frontMatter: false,
      body: false,
      backMatter: false,
    })

    onPageChange(page)
  }

  const body = data?.getBook.results.divisions.find(div => div.label === 'body')

  const frontMatter = data?.getBook.results.divisions.find(
    div => div.label === 'frontMatter',
  )

  const backMatter = data?.getBook.results.divisions.find(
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
    book: data?.getBook.results,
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
      bookId: data?.getBook.results.id,
      bookComponentId: selectedRows.map(x => x.id),
    }) && data?.getBook.results.settings.approvalOrgAdminEditor

  const getReviewData = () => {
    const userRoles = data?.getBook.results.teams.filter(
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
          data?.getBook?.results.bookComponents.map(itm => {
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
  }, [collapseAll, JSON.stringify(data?.getBook?.results.bookComponents)])

  const flattenBookComponentIdsForPage = bookComponentId => {
    const component = data?.getBook?.results.bookComponents.find(
      bc => bc.id === bookComponentId,
    )

    return [
      bookComponentId,
      ...component.bookComponents.map(bc => {
        return flattenBookComponentIdsForPage(bc)
      }),
    ].flat(1)
  }

  const handleSelectAllForTab = tab => {
    if (selectAll[tab]) {
      setSelectedRows([
        ...selectedRows,
        ...cloneDeep(
          data?.getBook?.results.bookComponents.filter(
            itm =>
              itm.componentType !== PART &&
              itm.status !== 'converting' &&
              itm.divisionId === divisionsMap[tab]?.id &&
              divisionsMap[tab].bookComponents
                .map(bcId => flattenBookComponentIdsForPage(bcId))
                .flat(1)
                .includes(itm.id),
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
    if (data && data.getBook.results) {
      const updatedSelection = selectedRows.map(item => {
        let selectedItem = item

        data.getBook.results.divisions.forEach(div => {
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

    subscribeToMore({
      document: OBJECT_UPDATE_SUBSCRIPTION,
      updateQuery: (prev, { subscriptionData }) => {
        if (!subscriptionData.data) return prev

        refetch()

        client.cache.evict({
          fieldName: SEARCH_BOOK_COMPONENTS.definitions[0].name.value,
        })

        return null
      },
      variables: { id: bookId },
    })
  })

  //   const partsList =
  //     data?.getBook.results && bodyPartsList(data?.getBook.results)

  const showHeaderRightComponent = section =>
    section.label === 'body' &&
    data?.getBook?.results.settings.toc.group_chapters_in_parts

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
      bookData: data?.getBook.results,
    })

    return returnObj
  }

  const handleRowClick = item => {
    const bookComponentUrl = `/organizations/${organizationId}/bookmanager/${bookId}/${item.bookComponentVersionId}#${item.parentId}`
    history.push(bookComponentUrl)
  }

  const formatDateTime = (date, type = 'start') => {
    if (!date || !(date instanceof Date)) {
      throw new Error('Invalid date provided')
    }

    const momentDate = moment(date)

    if (type === 'start') {
      // Set the time to the start of the day (00:00:00.000)
      momentDate.startOf('day')
    } else {
      // Set the time to the end of the day (23:59:59.999)
      momentDate.endOf('day')
    }

    const customISOString = momentDate.format(`YYYY-MM-DDTHH:mm:ss.SSSZ`)

    return customISOString
  }

  const clearFilters = () => {
    const currentFilters = cloneDeep(filters)

    filters.forEach((filter, idx) => {
      if (['lastUpdated', 'lastPublished'].includes(filter.name)) {
        currentFilters[idx].value = []
      } else {
        currentFilters[idx].value = ''
        currentFilters[idx].selected = false
      }
    })

    setFilters(currentFilters)
  }

  const setFilterValue = (filterName, value) => {
    const currentFilters = cloneDeep(filters)

    const index = currentFilters.findIndex(f => f.name === filterName)

    if (['lastUpdated', 'lastPublished'].includes(filterName)) {
      currentFilters[index].value = value || []
    } else {
      currentFilters[index].value = value
      currentFilters[index].selected = !!value
    }

    setFilters(currentFilters)
  }

  const handleSearch = () => {
    const criteria = [
      {
        field: 'bookId',
        operator: { eq: data.getBook.results.id },
      },
    ]

    searchQueryParams.filters.forEach(filter => {
      if (filter.name === 'division') {
        criteria.push({
          field: 'divisionId',
          operator: { eq: filter.value.value },
        })
      } else if (filter.name === 'status') {
        criteria.push({
          field: 'status',
          operator: {
            in: filter.value.map(obj => obj.value),
          },
        })
      } else if (
        filter.value &&
        (filter.name === 'lastUpdated' || filter.name === 'lastPublished')
      ) {
        const [startDate, endDate] = filter.value

        const fieldToQuery =
          filter.name === 'lastUpdated' ? 'updated' : 'publishedDate'

        if (startDate !== null) {
          const formattedStartDate = formatDateTime(startDate, 'start')

          criteria.push({
            field: fieldToQuery,
            operator: { ge: formattedStartDate },
          })
        }

        if (endDate !== null) {
          const formattedEndDate = formatDateTime(endDate, 'end')

          criteria.push({
            field: fieldToQuery,
            operator: { le: formattedEndDate },
          })
        }
      }
    })

    if (searchQueryParams.search) {
      criteria.push({
        field: 'search',
        operator: { containsAny: searchQueryParams.search },
      })
    }

    searchBookComponents({
      variables: {
        input: {
          skip: 0,
          take: pageSize,
          search: {
            criteria,
          },
        },
      },
    })

    setSearchOrFilterActive(true)
    setAppliedSearchQueryParams(searchQueryParams)
    setSearchCriteria(criteria)
  }

  const handleClear = () => {
    setShowingSearch(false)
    setSearchOrFilterActive(false)
    setAppliedSearchQueryParams(null)

    setSearchQueryParams({
      filters: [],
      search: '',
      sort: { field: ['updated'], direction: 'desc' },
    })

    clearFilters()
  }

  const handleChangeFilterValue = (filterName, value) => {
    const updatedFilters = searchQueryParams.filters.filter(
      filter => filter.name !== filterName,
    )

    if (value !== null) {
      updatedFilters.push({ name: filterName, value })
    }

    setSearchQueryParams({
      ...searchQueryParams,
      filters: updatedFilters,
    })

    setFilterValue(filterName, value)
  }

  const canDragItemsInDivision =
    data?.getBook?.results?.settings?.toc?.order_chapters_by === 'manual'

  const updatePlacement = ({ selectedBookComponents, selectedParts }) => {
    const finalPostObject = {
      bookId: data?.getBook.results.id,
      divisionId: bodyDivisionId,
      ids: selectedBookComponents.map(x => x.id),
      index: 0,
      partId: selectedParts.includes(bodyDivisionId) ? null : selectedParts[0],
    }

    return updateBookComponentOrder({
      refetchQueries: [
        {
          query: GET_BOOK,
          variables: {
            id: bookId,
            divisionLabel: activeTab,
            skip: skipEntries,
            take: pageSize,
          },
        },
      ],
      variables: finalPostObject,
    })
      .then(() => {
        if (searchOrFilterActive) onAfterSearchAction()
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
      bookId: data?.getBook.results.id,
      componentId: selectedBookComponents[0].id,
      partIds: selectedParts,
    }

    return repeatBookComponent({
      refetchQueries: [
        {
          query: GET_BOOK,
          variables: {
            id: bookId,
            divisionLabel: activeTab,
            skip: skipEntries,
            take: pageSize,
          },
        },
      ],
      variables: finalPostObject,
    })
      .then(() => {
        if (searchOrFilterActive) onAfterSearchAction()
      })
      .catch(res => {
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
        book={data?.getBook.results}
        modalIsOpen={modalPartIsOpen}
        onSkipEntriesChange={onSkipEntriesChange}
        pageSize={pageSize}
        section={activeTab}
        setIsOpen={setPartIsOpen}
        values={modalValues}
      />
      <BookHeader
        childrenRight={
          <ButtonGroup>
            <PermissionsGate scopes={['view-book-metadata']}>
              <BookMetadata book={data && data.getBook.results} />
            </PermissionsGate>

            <PermissionsGate scopes={['view-book-settings']}>
              <BookSettings
                book={data && data.getBook.results}
                collectionOptions={collectionOptions}
                loading={organizationLoading}
              />
            </PermissionsGate>

            <PermissionsGate scopes={['view-book-team']}>
              <BookTeams book={data && data.getBook.results} />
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
          </ButtonGroup>
        }
        title={data?.getBook.results.title}
        type={
          workflow === 'word' || chapterIndependently
            ? 'bookWithChapters'
            : 'book'
        }
        workflow={workflow}
      />
      <PermissionsGate scopes={['view-book']} showPermissionInfo>
        <Root>
          <BookManagerActions>
            <PermissionsGate scopes={['upload-bulk-chapters']}>
              <ActionRow>
                <BookUpload book={data && data.getBook.results} />
              </ActionRow>
            </PermissionsGate>

            <FilterSearchGroup>
              {showFilters &&
                filters.map(
                  ({ name, component: FilterComponent, ...filterProps }) => (
                    <FilterComponent
                      key={name}
                      {...filterProps}
                      onChange={val => handleChangeFilterValue(name, val)}
                    />
                  ),
                )}

              <StyledCheckbox
                checked={showFilters}
                data-test-id="show-filter-checkbox"
                label="Show filters"
                onClick={() => setShowFilters(!showFilters)}
              />

              <SearchInput
                triggerSearch={v => {
                  setSearchQueryParams({ ...searchQueryParams, search: v })
                }}
                value={searchQueryParams.search}
              />
              <SearchButton
                // disabled={
                //   searchQueryParams.search === '' || searchQueryParams.filters.length === 0
                // }
                onClick={handleSearch}
                status="primary"
              >
                Search
              </SearchButton>

              <ClearButton onClick={handleClear} outlined status="primary">
                Clear
              </ClearButton>
            </FilterSearchGroup>
          </BookManagerActions>

          {searchOrFilterActive && data?.getBook?.results.divisions ? (
            <SearchResultList
              divisions={data?.getBook?.results.divisions}
              endIndex={
                searchResults?.metadata.take === '-1'
                  ? searchResults?.metadata.total
                  : parseInt(searchResults?.metadata.skip, 10) +
                    parseInt(searchResults?.results.length, 10)
              }
              loading={loadingSearchResults}
              onClickResult={() => {}}
              queryParams={appliedSearchQueryParams}
              searchResults={searchResults?.results}
              selectedRows={selectedRows}
              setSelectedRows={setSelectedRows}
              sortOrder="updatedAt"
              startIndex={
                searchResults?.metadata.total === '0'
                  ? 0
                  : parseInt(searchResults?.metadata.skip, 10) + 1
              }
              totalResults={searchResults?.metadata.total}
            />
          ) : (
            <Tabs
              activeKey={activeTab}
              onChangeTab={handleTabChange}
              outlined
              tabItems={data.getBook.results.divisions.map(
                (section, sectionIndex) => {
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
                        book={data?.getBook.results}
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
                },
              )}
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

            {data?.getBook.results?.settings.toc.group_chapters_in_parts && (
              <PermissionsGate scopes={['move-book-to']}>
                <MoveComponents
                  bodyId={bodyDivisionId}
                  idDisabled={!isAllowedToMoveChapters}
                  isLoading={updatingOrder || moveLoading}
                  key="move-book-component"
                  listOfParts={searchMoveComponentsData}
                  loadingParts={searchMoveComponentsLoading}
                  onMoveAbove={params => {
                    onMoveAbove(params)
                    setIsMoved(isMoved + 1)
                    setSelectedRows([])
                  }}
                  onMoveBelow={params => {
                    onMoveBelow(params)
                    setIsMoved(isMoved + 1)
                    setSelectedRows([])
                  }}
                  onMoveInsidePart={params => {
                    onMoveInsidePart(params)
                    setIsMoved(isMoved + 1)
                    setSelectedRows([])
                  }}
                  onSearch={onMoveSearch}
                  selectedBookComponents={selectedRows}
                  updatePlacement={params => {
                    updatePlacement(params)
                    setIsMoved(isMoved + 1)
                  }}
                />
              </PermissionsGate>
            )}
            {data?.getBook.results?.settings.toc.group_chapters_in_parts &&
              activeTab === 'body' && (
                <PermissionsGate scopes={['repeat-book-to']}>
                  <MoveComponents
                    idDisabled={!isAllowedToRepeatChapters}
                    isLoading={loadingRepeat}
                    key="repeat-book-component"
                    listOfParts={searchMoveComponentsData}
                    loadingParts={searchMoveComponentsLoading}
                    onSearch={onMoveSearch}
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
        middleComponent={
          <Pagination
            currentPage={
              currentPages[searchOrFilterActive ? 'search' : activeTab]
            }
            key="pagination"
            onPageChanged={handlePageChange}
            pageLimit={pageSize}
            pageNeighbours={1}
            showFirstPage
            totalRecords={totalRecords}
          />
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
