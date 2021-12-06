/* eslint-disable react/prop-types */
import React, { useContext, useState } from 'react'
import moment from 'moment'
import styled from 'styled-components'
import { Redirect } from 'react-router-dom'

import { grid } from '@pubsweet/ui-toolkit'

import query from './graphql'
import { Table } from '../../components/Datatable'
import { TableWithToolbar } from '../../components'

import ConstantsContext from '../../../app/constantsContext'

import CurrentUserContext from '../../../app/userContext'
import Select from '../../components/common/Select'

const Root = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;
  width: 100%;

  > div:first-child {
    flex-grow: 1;
  }
`

const Top = styled.div`
  display: flex;
  justify-content: space-between;
  padding: 0 ${grid(2)};
`

const FiltersRow = styled.div`
  display: flex;
  justify-content: flex-end;
  padding: ${grid(1)} ${grid(2)};
`

const Filter = styled(Select)`
  width: 200px;

  &:not(:last-child) {
    margin-right: ${grid(1)};
  }
`

const ChaptersPanel = props => {
  const { currentUser } = useContext(CurrentUserContext)
  const [selectedStatus, setSelectedStatus] = useState('converting')

  const columns = [
    {
      cellRenderer: () => ({ cellData }) => <span>{cellData}</span>,
      dataKey: 'id',
      dynamicHeight: true,
      disableSort: true,
      label: 'BookComponent Id',
      width: 200,
    },
    {
      cellRenderer: () => ({ cellData }) => <span>bcms{cellData}</span>,
      dataKey: 'alias',
      dynamicHeight: true,
      disableSort: true,
      label: 'bcmsId',
      width: 200,
    },
    {
      cellRenderer: () => ({ cellData }) => <span>{cellData}</span>,
      dataKey: 'status',
      dynamicHeight: true,
      disableSort: true,
      label: 'Status',
      width: 100,
    },
    {
      cellRenderer: () => ({ rowData }) => {
        return (
          <span>
            {rowData?.notification?.updated
              ? moment(rowData.notification.updated).fromNow()
              : '-'}
          </span>
        )
      },
      dynamicHeight: true,
      dataKey: 'updated',
      disableSort: true,
      label: 'Last Updated',
      width: 100,
    },
    {
      cellRenderer: () => ({ rowData }) => (
        <span>
          {rowData?.notification?.created
            ? moment(rowData.notification.created).fromNow()
            : '-'}
        </span>
      ),
      dynamicHeight: true,
      dataKey: 'created',
      disableSort: true,
      label: 'Last Created',
      width: 100,
    },
    {
      cellRenderer: () => ({ cellData, rowData }) => (
        <span>
          <a
            href={`/organizations/${rowData.organisationId}/bookmanager/${rowData.bookId}/${rowData.bookComponentVersionId}`}
            onClick={e => e.stopPropagation()}
            rel="noreferrer"
            target="_blank"
          >
            Chapter url
          </a>
        </span>
      ),
      dataKey: '',
      dynamicHeight: true,
      disableSort: true,
      label: 'URL',
      width: 100,
    },
    {
      cellRenderer: () => ({ rowData }) => (
        <span>{rowData?.notification?.id}</span>
      ),
      dataKey: 'jobId',
      dynamicHeight: true,
      disableSort: true,
      label: 'Notification ID',
      width: 200,
    },
    {
      cellRenderer: () => ({ rowData }) => (
        <span>{rowData?.notification?.jobId}</span>
      ),
      dataKey: 'jobId',
      dynamicHeight: true,
      disableSort: true,
      label: 'JOB ID',
      width: 100,
    },
    {
      cellRenderer: () => ({ rowData }) => (
        <span>{rowData?.notification?.topic}</span>
      ),
      dataKey: 'topic',
      dynamicHeight: true,
      disableSort: true,
      label: 'Topic',
      width: 300,
    },
    {
      cellRenderer: () => ({ rowData }) => {
        return (
          <span>{rowData?.notification?.proccessed ? 'true' : 'false'}</span>
        )
      },
      dataKey: 'proccessed',
      dynamicHeight: true,
      disableSort: true,
      label: 'Proccessed',
      width: 100,
    },
    {
      cellRenderer: () => ({ rowData }) => (
        <span>{rowData?.notification?.uploaded ? 'true' : 'false'}</span>
      ),
      dataKey: 'uploaded',
      dynamicHeight: true,
      disableSort: true,
      label: 'Uploaded',
      width: 100,
    },
    {
      cellRenderer: () => ({ rowData }) => (
        <span>{rowData?.notification?.packageType}</span>
      ),
      dataKey: 'packageType',
      dynamicHeight: true,
      disableSort: true,
      label: 'Package Type',
      width: 200,
    },
    {
      cellRenderer: () => ({ rowData }) => (
        <span>{rowData?.notification?.options}</span>
      ),
      dataKey: 'options',
      dynamicHeight: true,
      disableSort: true,
      label: 'Options',
      width: 150,
    },
    {
      cellRenderer: () => ({ rowData }) => (
        <span>{rowData?.notification?.timeout}</span>
      ),
      dataKey: 'timeout',
      dynamicHeight: true,
      disableSort: true,
      label: 'TimeOut',
      width: 100,
    },
    {
      cellRenderer: () => ({ rowData }) => (
        <span>{rowData?.notification?.timeout}</span>
      ),
      dataKey: 'timeout',
      dynamicHeight: true,
      disableSort: true,
      label: 'Actions',
      width: 100,
    },
  ]

  const { s } = useContext(ConstantsContext)

  if (!currentUser?.auth.isSysAdmin) {
    return <Redirect to="/organizations" />
  }

  return (
    <Root>
      <Top>
        <FiltersRow>
          <Filter
            isClearable
            onChange={v => {
              if (!v) setSelectedStatus(null)
              if (v) setSelectedStatus(v.value)
            }}
            options={[
              { value: 'failed', label: 'Failed' },
              { value: 'converting', label: 'Converting' },
              { value: 'loading-preview', label: 'Loading Preview' },
              { value: 'publishing', label: 'Publishing' },
            ]}
            placeholder="Status"
          />
        </FiltersRow>
      </Top>
      <TableWithToolbar
        pushRightAfter={-1}
        query={query.GET_CHAPTERS_OVERVIEW}
        target="getChaptersOverview"
        tools={{ right: [] }}
        variables={{
          input: {
            skip: 0,
            sort: { direction: 'desc', field: ['updated'] },
            take: 50,
            search: {
              criteria: [
                {
                  or: [
                    {
                      field: 'status',
                      operator: {
                        eq: selectedStatus,
                      },
                    },
                  ],
                },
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
        }) => {
          return (
            <Table
              columns={[checkboxColumn].concat(columns)}
              count={count}
              key="table"
              loadedData={loadedData}
              noDataMessage={s('pages.noOrg')}
              selectedRows={selectedRows}
              setSelectedRows={setSelectedRows}
            />
          )
        }}
      </TableWithToolbar>
    </Root>
  )
}

export default ChaptersPanel
