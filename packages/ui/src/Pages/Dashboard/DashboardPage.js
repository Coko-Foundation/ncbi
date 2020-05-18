/* eslint-disable no-shadow */
/* eslint-disable no-unused-vars */
/* eslint-disable no-debugger */
/* eslint-disable react/prop-types */
/* eslint-disable sort-keys */
import React, { useState, useEffect } from 'react'
import styled from 'styled-components'
import { TextField as uiTextField, IconButton, Link, Icon } from '@pubsweet/ui'
import { override, th } from '@pubsweet/ui-toolkit'
import { v4 as uuidv4 } from 'uuid'

import query from './graphql'
import { Table } from './../../components/Datatable'
// import PublishBulk from './PublishBulk'
import DeleteBulk from './DeleteBulk'
import CreateBook from './CreateBook'
import { Document, TableWithToolbar, SecondaryMenu } from './../../components'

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

const DashboardPage = props => {
  const [searchValue, setSearchValue] = useState('')

  // const setPageMenu = useMenu()

  // useEffect(() => {
  //   setPageMenu({
  //     type: 'update',
  //     payload: {
  //       page: [<CreateBook searchValue={searchValue} />],
  //       pushRightAfter: 2,
  //     },
  //   })
  // }, [searchValue])

  const columns = [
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
        <span title={cellData}>{cellData}</span>
      ),
      dynamicHeight: true,
      dataKey: 'title',
      disableSort: true,
      label: 'Title',
    },
  ]

  useMenu({
    pushRightAfter: 2,
    page: [<CreateBook />],
  })

  return (
    <Root>
      <TableWithToolbar pushRightAfter={1} tools={[DeleteBulk]}>
        {({ checkboxColumn, selectedRows, setSelectedRows }) => (
          <Table
            columns={[checkboxColumn].concat(columns)}
            key="dashbaord"
            noDataMessage="No books available"
            onColumnClick={props => {
              if (props.dataKey === 'id') props.event.stopPropagation()
            }}
            onRowClick={({ rowData, event, index }) =>
              props.history.push(`/bookmanager/${rowData.id}`)
            }
            query={query.GET_BOOKS}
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
