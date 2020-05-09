/* eslint-disable no-shadow */
/* eslint-disable no-debugger */
/* eslint-disable react/prop-types */
/* eslint-disable sort-keys */
import React, { useState } from 'react'
import styled from 'styled-components'
import { override } from '@pubsweet/ui-toolkit'
import { TextField as uiTextField } from '@pubsweet/ui'

import query from '../graphql'

import { TableWithToolbar, SecondaryMenu } from '../../../components'
import { Table } from '../../../components/Datatable'
import UpdateBulk from './UpdateBulk'
import DeleteBulk from './DeleteBulk'
import CreateOrganisation from './CreateOrganisation'

import useMenu from '../../../common/useMenu'

// #region styled-components
const Root = styled.div`
  display: flex;
  ${override('ui.Organization')};
`

const TextField = styled(uiTextField)`
  margin: 0;
  max-height: 30px;
  padding-left: 10px;
`

// #endregion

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

const OrganisationsPage = props => {
  const [searchValue, setSearchValue] = useState('')

  const columns = [
    {
      cellRenderer: () => ({ cellData, rowData }) => <span>{cellData}</span>,
      dataKey: 'name',
      dynamicHeight: true,
      disableSort: true,
      label: 'Organization',
    },
    {
      dataKey: 'email',
      disableSort: true,
      label: 'E-mail',
    },
    {
      cellRenderer: () => ({ cellData }) => (cellData ? 'Signed' : 'Pending'),
      dataKey: 'agreement',
      disableSort: true,
      label: 'Agreement',
    },
  ]

  useMenu({
    pushRightAfter: 2,
    page: [<CreateOrganisation />],
  })

  return (
    <>
      <SecondaryMenu
        navLinkComponentsRight={[
          <SearchMenu
            triggerSearch={value => {
              setSearchValue(value)
            }}
          />,
        ]}
      />
      <Root>
        <TableWithToolbar pushRightAfter={2} tools={[UpdateBulk, DeleteBulk]}>
          {({ checkboxColumn, selectedRows, setSelectedRows }) => (
            <Table
              columns={[checkboxColumn].concat(columns)}
              key="table"
              noDataMessage="No organizations available"
              onColumnClick={props => {
                if (props.dataKey === 'id') props.event.stopPropagation()
              }}
              onRowClick={({ rowData, event, index }) =>
                props.history.push(`/admin/organization/${rowData.id}`)
              }
              query={query.GET_ORGANISATIONS}
              selectedRows={selectedRows}
              setSelectedRows={setSelectedRows}
              target="getOrganisations"
              variables={{
                input: {
                  skip: 0,
                  sort: { direction: 'asc', field: ['name'] },
                  take: 10,
                  search: {
                    criteria: [
                      {
                        field: 'document',
                        operator: { fullSearch: searchValue },
                      },
                    ],
                  },
                },
              }}
            />
          )}
        </TableWithToolbar>
      </Root>
    </>
  )
}

export default OrganisationsPage
