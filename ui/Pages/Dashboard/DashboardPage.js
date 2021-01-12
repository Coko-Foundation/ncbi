/* eslint-disable no-shadow */
/* eslint-disable no-unused-vars */
/* eslint-disable no-debugger */
/* eslint-disable react/prop-types */
import React, { useState, useEffect } from 'react'
import styled from 'styled-components'
import { TextField as uiTextField, IconButton, Link, Icon } from '@pubsweet/ui'
import { override, th } from '@pubsweet/ui-toolkit'
import { v4 as uuidv4 } from 'uuid'

import query from './graphql'
import { Table } from '../../components/Datatable'
// import PublishBulk from './PublishBulk'

import DeleteBulk from './DeleteBulk'
import ArchiveBulk from './ArchiveBulk'
import DownloadBulk from './DownloadBulk'
import ApproveBulk from './ApproveBulk'
import ReadyPublishBulk from './ReadyPublishBulk'
import PublishBulk from './PublishBulk'
import OrganizationAccess from './OrganizationAccess'

import CreateBook from './CreateBook'
import {
  Document,
  TableWithToolbar,
  SecondaryMenu,
  IconButton as ButtonIcon,
  NavBar,
  ActionBar,
  SvgIcon,
  Filter,
} from '../../components'

import useMenu from '../../common/useMenu'

const Root = styled.div`
  display: flex;
  flex-direction: column;
  ${override('ui.Organization')};
`

// todo: put this into theme
const TextField = styled(uiTextField)`
  height: 100%;
  margin: 0;
  max-width: 220px;

  > input {
    border: none;
    padding-left: 12px;
  }

  > input::placeholder {
    color: ${th('colorText')};
    line-height: calc(${th('gridUnit')}*4);
    opacity: 1;
  }
`

const SearchMenu = ({ triggerSearch }) => {
  const [textSearch, setTextSearch] = useState('')
  return (
    <TextField
      onChange={event => setTextSearch(event.target.value)}
      placeholder="Search"
      value={textSearch}
    />
  )
}

const HideArchive = () => <ButtonIcon>Hide archived</ButtonIcon>
const FilterButton = () => <ButtonIcon icon="filter" />

const filterItems = [
  {
    label: 'Organization',
    elements: [
      { label: 'organization X', isChecked: false },
      { label: 'organization Y', isChecked: false },
      { label: 'organization Z', isChecked: false },
    ],
  },
  {
    label: 'Edition',
    elements: [
      { label: '1st Edition', isChecked: false },
      { label: '2nd Edition', isChecked: false },
    ],
  },
]

const NavigationBar = () => {
  const title = 'Collections and books'
  const [filterOpened, setFilterOpened] = useState(false)
  return (
    <div>
      <NavBar
        navComponents={
          [
            // <SearchMenu triggerSearch />,
            // <HideArchive />,
            // <FilterButton
            //   lastItem
            //   onClick={event => {
            //     setFilterOpened(prevState => !filterOpened)
            //   }}
            // />,
          ]
        }
      >
        {title}
      </NavBar>
      <Filter isOpened={filterOpened} items={filterItems} />
    </div>
  )
}

const DashboardPage = ({ history, currentUser }) => {
  const [searchValue, setSearchValue] = useState('')
  const bookQuery = query.GET_BOOKS

  const columns = [
    {
      cellRenderer: () => ({ cellData }) => <Document format={cellData} />,
      dataKey: 'workflow',
      disableSort: true,
      width: 100,
      label: 'Source',
    },
    {
      cellRenderer: () => ({ rowData }) => <SvgIcon name="book" />,
      dataKey: 'workflow',
      disableSort: true,
      width: 70,
      label: 'Type',
    },
    {
      cellRenderer: () => ({ cellData, rowData }) => (
        <span title={cellData}>{cellData}</span>
      ),
      dynamicHeight: true,
      dataKey: 'title',
      disableSort: true,
      label: 'Title',
    },
  ]

  const tools = {
    left: [PublishBulk, ReadyPublishBulk, ApproveBulk],
    right: [DownloadBulk, ArchiveBulk, DeleteBulk],
  }

  const setPageMenu = useMenu()

  useEffect(() => {
    setPageMenu({
      payload: {
        page: [
          <CreateBook key="create-book" />,
          <OrganizationAccess
            currentUser={currentUser}
            key="organization-access"
          />,
        ],
        pushRightAfter: 2,
      },
      type: 'update',
    })
  }, [currentUser])

  return (
    <Root>
      <NavigationBar />
      <TableWithToolbar
        pushRightAfter={3}
        query={bookQuery}
        target="getBooks"
        tools={tools}
        variables={{
          input: {
            skip: 0,
            sort: { direction: 'asc', field: ['title'] },
            take: 10,
            search: {
              criteria: [
                { field: 'title', operator: { fullSearch: searchValue } },
              ],
            },
          },
        }}
      >
        {({
          checkboxColumn,
          selectedRows,
          setSelectedRows,
          loadedData,
          count,
        }) => (
          <Table
            columns={[checkboxColumn].concat(columns)}
            count={count}
            key="dashbaord"
            loadedData={loadedData}
            noDataMessage="No books available"
            onColumnClick={props => {
              if (props.dataKey === 'id') props.event.stopPropagation()
            }}
            onRowClick={({ rowData, event, index }) =>
              history.push(`/bookmanager/${rowData.id}`)
            }
            selectedRows={selectedRows}
            setSelectedRows={setSelectedRows}
            target="getBooks"
            variables={{
              input: {
                skip: 0,
                sort: { direction: 'asc', field: ['title'] },
                take: 10,
                search: {
                  criteria: [
                    { field: 'title', operator: { fullSearch: searchValue } },
                  ],
                },
              },
            }}
          />
        )}
      </TableWithToolbar>
    </Root>
  )
}

export default DashboardPage
