/* eslint-disable react/prop-types */
/* eslint-disable no-shadow */

import React, { useState } from 'react'
import styled from 'styled-components'

import query from './graphql'
import { Table } from '../../components/Datatable'
// import PublishBulk from './PublishBulk'

import DeleteBulk from './DeleteBulk'
import ArchiveBulk from './ArchiveBulk'
import DownloadBulk from './DownloadBulk'
import ApproveBulk from './ApproveBulk'
import ReadyPublishBulk from './ReadyPublishBulk'
import PublishBulk from './PublishBulk'
import useMenu from '../../common/useMenu'
// import CreateBook from './CreateBook'

import {
  Document,
  TableWithToolbar,
  // NavBar,
  SvgIcon,
} from '../../components'

const Root = styled.div`
  flex-basis: 100%;
`

const BooksCollectionsPage = props => {
  const [
    searchValue,
    // setSearchValue
  ] = useState('')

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
    // {
    //   cellRenderer: () => ({ cellData, rowData }) => (
    //     <span title={cellData}>{new Date(cellData).toLocaleDateString()}</span>
    //   ),
    //   dynamicHeight: true,
    //   dataKey: 'updated',
    //   disableSort: true,
    //   label: 'Last Updated',
    // },

    // {
    //   cellRenderer: () => ({ cellData, rowData }) => (
    //     <span title={cellData}>{new Date(cellData).toLocaleDateString()}</span>
    //   ),
    //   dynamicHeight: true,
    //   dataKey: 'updated',
    //   disableSort: true,
    //   label: 'Last Published',
    // },
  ]

  const tools = [
    PublishBulk,
    ReadyPublishBulk,
    ApproveBulk,
    DownloadBulk,
    ArchiveBulk,
    DeleteBulk,
  ]

  useMenu({
    pushRightAfter: 1,
    // page: [<CreateBook key={1} />],
  })

  return (
    <Root>
      {/* <NavBar /> */}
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
              props.history.push(`/bookmanager/${rowData.id}`)
            }
            selectedRows={selectedRows}
            // setPagination={setPagination}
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

export default BooksCollectionsPage
