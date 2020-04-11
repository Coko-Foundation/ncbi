/* eslint-disable no-unused-vars */
/* eslint-disable no-debugger */
/* eslint-disable react/prop-types */
/* eslint-disable sort-keys */
import React, { useState } from 'react'
import styled from 'styled-components'
import { th } from '@pubsweet/ui-toolkit'
import { Icon, TextField as uiTextField } from '@pubsweet/ui'
import { v4 as uuidv4 } from 'uuid'
import query from '../graphql'
import { Table } from '../../../components/Datatable'
import UpdateUsersBulk from './UpdateBulk'
import UpdateTeamsBulk from './UpdateTeamsBulk'
import UsersModal from './Modals/UserModal'
import { ActionBar } from '../../../components'

import useMenu from '../../../common/useMenu'

const Root = styled.div`
  display: flex;
`
const Title = styled.span`
  /* cursor: pointer; */
  font-weight: bold;
`
const Wrapper = styled.div`
  width: 200px;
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

const RoundIcon = styled(Icon)`
  border-radius: 50%;
  background: ${props => props.background};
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

const UsersPage = ({ organisationId, teams }) => {
  const [selectedRows, setSelectedRows] = useState([])
  const [uuid, refetchData] = useState(uuidv4())
  const [searchValue, setSearchValue] = useState('')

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
      cellRenderer: () => ({ cellData, rowData }) =>
        rowData.verified ? (
          <UsersModal
            cellData={cellData}
            editMode
            refetchData={refetchData}
            rowData={rowData}
            teams={teams}
          >
            {cellData}
          </UsersModal>
        ) : (
          <Title>{cellData}</Title>
        ),
      dataKey: 'givenName',
      disableSort: true,
      label: 'Given Name',
    },
    {
      dataKey: 'surname',
      disableSort: true,
      label: 'Surname',
    },
    {
      dataKey: 'username',
      disableSort: true,
      label: 'username',
    },
    {
      dataKey: 'email',
      disableSort: true,
      label: 'Email',
    },
    {
      cellRenderer: () => ({ cellData }) =>
        cellData
          .filter(
            cell => cell.role !== 'user' && cell.role !== 'adminOrganisation',
          )
          .map(item => `${item.name}`)
          .join(', '),
      dataKey: 'teams',
      disableSort: true,
      label: 'Team',
    },
    {
      cellRenderer: () => ({ cellData, rowData }) =>
        cellData.filter(cell => cell.role === 'adminOrganisation').length ? (
          <RoundIcon
            background="#66CC99"
            color="#fff"
            title="Organization Admin"
          >
            check
          </RoundIcon>
        ) : (
          ''
        ),
      dataKey: 'teams',
      disableSort: true,
      label: 'Admin',
      flexShrink: 0,
      width: 400,
    },
    {
      cellRenderer: () => ({ cellData, rowData }) =>
        cellData ? (
          <RoundIcon background="#686868" color="#fff" title="Accepted">
            check
          </RoundIcon>
        ) : (
          <RoundIcon background="#ED9732" color="#fff" title="Pending">
            minus
          </RoundIcon>
        ),
      dataKey: 'verified',
      disableSort: true,
      label: 'Accept',
      width: 400,
    },
  ]

  useMenu([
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
        noDataMessage="No users found"
        perPage={10}
        query={query.GET_ORGANISATION_USERS}
        target="getOrganisation.users"
        variables={{
          id: organisationId,
          input: {
            skip: 0,
            sort: { direction: 'asc', field: ['username'] },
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
          <UpdateTeamsBulk
            organisation={organisationId}
            organisationId={organisationId}
            refetchData={refetchData}
            selectedRows={selectedRows}
            setSelectedRows={setSelectedRows}
            teams={teams}
          />,
          <UpdateUsersBulk
            organisationId={organisationId}
            refetchData={refetchData}
            selectedRows={selectedRows}
            setSelectedRows={setSelectedRows}
          />,
        ]}
      />
    </Root>
  )
}

export default UsersPage
