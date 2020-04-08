/* eslint-disable no-unused-vars */
/* eslint-disable no-debugger */
/* eslint-disable react/prop-types */
/* eslint-disable sort-keys */
import React, { useState } from 'react'
import styled from 'styled-components'
import {
  TextField as uiTextField,
  IconButton,
  Link as uiLink,
  Icon,
} from '@pubsweet/ui'
import { override, th } from '@pubsweet/ui-toolkit'
import { v4 as uuidv4 } from 'uuid'

import query from './graphql'
import { Table } from './../../components/Datatable'
// import PublishBulk from './PublishBulk'
import DeleteBulk from './DeleteBulk'
import CreateBook from './CreateBook'
import { ActionBar, Document } from './../../components'

import useMenu from './../../common/useMenu'

const Root = styled.div`
  display: flex;
  ${override('ui.Organization')};
`
const TextField = styled(uiTextField)`
  margin: 0;
  max-height: 20px;
  padding-left: 10px;
`

const Link = styled(uiLink)`
  color: ${th('colorText')};
  text-decoration: none;
`
const BookIcon = styled(Icon)`
  width: 30px;
`

const SearchMenu = ({ triggerSearch }) => {
  const [textSearch, setTextSearch] = useState('')
  return (
    <TextField
      onChange={event => {
        setTextSearch(event.target.value)
        triggerSearch(event.target.value)
      }}
      placeholder="search"
      value={textSearch}
    />
  )
}

const DashboardPage = () => {
  const [selectedRows, setSelectedRows] = useState([])
  const [searchValue, setSearchValue] = useState('')

  const [uuid, refetchData] = useState(uuidv4())

  const rowsSelection = item => {
    if (item === true) {
      setSelectedRows(['all'])
      return
    } else if (item === false) {
      setSelectedRows([])
      return
    }

    if (item.checked) {
      selectedRows.push(item.id)
      setSelectedRows(selectedRows)
    } else {
      const index = selectedRows.indexOf(item.id)
      if (index > -1) {
        selectedRows.splice(index, 1)
      }
      setSelectedRows(selectedRows)
    }
  }

  const columns = [
    {
      cellRenderer: 'checkbox',
      checkBoxFn: item => rowsSelection(item),
      dataKey: 'id',
      disableSort: true,
      headerRenderer: 'checkbox',
      headerRowRenderer: 'checkbox',
      width: '45',
    },
    {
      cellRenderer: () => ({ cellData }) => <Document format={cellData} />,
      dataKey: 'workflow',
      disableSort: true,
      width: 80,
      label: '',
    },
    {
      cellRenderer: () => ({ cellData }) => (
        <BookIcon color="#05b8cf">book-open</BookIcon>
      ),
      dataKey: 'id',
      disableSort: true,
      width: 70,
      label: '',
    },
    {
      cellRenderer: () => ({ cellData, rowData }) => (
        <Link to={`/bookmanager/${rowData.id}`}>
          <strong>{cellData}</strong>
        </Link>
      ),
      dataKey: 'title',
      disableSort: true,
      label: 'Title',
    },

    {
      // cellRenderer: ({ cellData }) => () => <span>{cellData}</span>,
      dataKey: 'updated',
      disableSort: true,
      label: 'Activity',
    },
  ]

  useMenu([
    <CreateBook refetchData={refetchData} />,
    <SearchMenu
      triggerSearch={value => {
        setSearchValue(value)
        refetchData(uuidv4())
      }}
    />,
  ])

  return (
    <Root>
      <Table
        columns={columns}
        key={`refetch-data-${uuid}`}
        noDataMessage="No books available"
        query={query.GET_BOOKS}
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
      <ActionBar
        // items={[
        //   <PublishBulk refetchData={refetchData} selectedRows={selectedRows} />,
        // ]}
        rightItems={[
          //   <IconButton
          //     refetchData={refetchData}
          //     selectedRows={selectedRows}
          //     icon="check"
          //   >
          //     Aproove
          //   </IconButton>,
          //   <IconButton
          //     refetchData={refetchData}
          //     selectedRows={selectedRows}
          //     icon="eye"
          //   >
          //     Preview
          //   </IconButton>,
          //   <IconButton
          //     refetchData={refetchData}
          //     selectedRows={selectedRows}
          //     icon="download"
          //   >
          //     Download
          //   </IconButton>,
          //   <IconButton
          //     refetchData={refetchData}
          //     selectedRows={selectedRows}
          //     icon="archive"
          //   >
          //     Archive
          //   </IconButton>,
          <DeleteBulk refetchData={refetchData} selectedRows={selectedRows} />,
        ]}
      />
    </Root>
  )
}

export default DashboardPage
