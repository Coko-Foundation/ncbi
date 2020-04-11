/* eslint-disable no-debugger */
/* eslint-disable react/prop-types */
/* eslint-disable sort-keys */
import React, { useState } from 'react'
import styled from 'styled-components'
import { override, th } from '@pubsweet/ui-toolkit'
import { TextField as uiTextField } from '@pubsweet/ui'
import { v4 as uuidv4 } from 'uuid'

import query from '../graphql'

import { Table } from '../../../components/Datatable'
import UpdateBulk from './UpdateBulk'
import DeleteBulk from './DeleteBulk'
import CreateOrganisation from './CreateOrganisation'
import { ActionBar } from '../../../components'

import useMenu from '../../../common/useMenu'

const Root = styled.div`
  display: flex;
  ${override('ui.Organization')};
`

const TextField = styled(uiTextField)`
  margin: 0;
  max-height: 30px;
  padding-left: 10px;
`

const Link = styled.a`
  color: ${th('colorText')};
  font-family: ${th('fontInterface')};
  font-size: ${th('fontSizeBase')};
  line-height: ${th('gridUnit')};
  text-decoration: none;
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

const OrganisationsPage = () => {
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
      width: '100',
    },
    {
      cellRenderer: () => ({ cellData, rowData }) => (
        <Link href={`/admin/organization/${rowData.id}`}>
          <strong>{cellData}</strong>
        </Link>
      ),
      dataKey: 'name',
      disableSort: true,
      label: 'Organization',
      flexGrow: 1,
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
      flexGrow: 0,
      flexShrink: 0,
      width: 300,
    },
  ]

  useMenu([
    <CreateOrganisation refetchData={refetchData} />,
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
        noDataMessage="No organizations available"
        query={query.GET_ORGANISATIONS}
        target="getOrganisations"
        variables={{
          input: {
            skip: 0,
            sort: { direction: 'asc', field: ['name'] },
            take: 10,
            search: {
              criteria: [
                { field: 'document', operator: { fullSearch: searchValue } },
              ],
            },
          },
        }}
      />
      <ActionBar
        rightItems={[
          <UpdateBulk refetchData={refetchData} selectedRows={selectedRows} />,
          <DeleteBulk refetchData={refetchData} selectedRows={selectedRows} />,
        ]}
      />
    </Root>
  )
}

export default OrganisationsPage
