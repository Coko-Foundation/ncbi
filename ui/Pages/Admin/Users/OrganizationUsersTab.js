/* eslint-disable react/jsx-key */
/* eslint-disable no-shadow */
/* eslint-disable spaced-comment */
/* eslint-disable no-unused-vars */
/* eslint-disable no-debugger */
/* eslint-disable react/prop-types */
/* eslint-disable sort-keys */
/* stylelint-disable declaration-no-important */
import React, { useState, useContext } from 'react'
import styled from 'styled-components'
import { Icon, TextField as uiTextField, Action } from '@pubsweet/ui'
import { CellMeasurerCache } from 'react-virtualized'
import { useQuery } from '@apollo/client'
import query from '../graphql'
import { Table } from '../../../components/Datatable'
import UsersModal from './Modals/UserModal'
import { TableWithToolbar, SecondaryMenu } from '../../../components'
import ConstantsContext from '../../../../app/constantsContext'
import InviteUser from './Modals/InviteUser'

import UpdateStatusBulk from './UpdateStatusBulk'
import UpdateTeamsBulk from './UpdateTeamsBulk'

//#region Styles
const Root = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
`

const TextField = styled(uiTextField)`
  margin: 0;
  max-height: 30px;
  padding-left: 10px;
`

const RoundIcon = styled(Icon)`
  background: ${props => props.background};
  border-radius: 50%;
  padding-left: 4px !important;
`

//#endregion

const cache = new CellMeasurerCache({
  fixedWidth: true,
  minHeight: 40,
})

const initialValues = params => ({
  id: params.organization,
  input: {
    skip: 0,
    sort: { direction: 'asc', field: ['username'] },
    take: 10,
    search: {
      criteria: [
        {
          field: 'document',
          operator: { fullSearch: params.searchValue },
        },
      ],
    },
  },
})

const Search = ({ setSearchValue, searchValue }) => (
  <TextField
    data-test-id="search"
    key="searh"
    onChange={event => {
      setSearchValue(event.target.value)
    }}
    placeholder="search"
    value={searchValue}
  />
)

const UsersTab = ({ organisationId, props }) => {
  // eslint-disable-next-line no-restricted-globals
  location.hash = 'users'
  const [searchValue, setSearchValue] = useState('')
  const [rowModal, setRowModal] = useState()

  const variables = initialValues({
    organization: organisationId,
    searchValue,
  })

  const { loading, data } = useQuery(query.GET_ORGANISATION_USERS, {
    notifyOnNetworkStatusChange: true,
    variables,
  })

  const teams = data?.getOrganisation?.teams.filter(
    team => team.role !== 'user',
  )

  const columns = [
    {
      cellRenderer: () => ({ ...params }) => params.cellData,
      dataKey: 'givenName',
      disableSort: true,
      label: 'Given Name',
      dynamicHeight: true,
      flexShrink: 0,
      flexGrow: 0,
      width: 400,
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
      cellRenderer: () => ({ ...params }) => {
        const isPublisher = data?.getOrganisation.settings.type === 'publisher'

        const admin =
          (params.cellData || []).filter(cell => cell.role === 'orgAdmin')
            .length === 1
            ? 'Admin'
            : ''

        let secondRole = ''

        if (isPublisher) {
          secondRole =
            (params.cellData || []).filter(cell => cell.role === 'editor')
              .length === 1
              ? (params.cellData || []).filter(
                  cell => cell.role === 'editor',
                )[0].name
              : ''
        } else {
          secondRole =
            (params.cellData || []).filter(cell => cell.role === 'awardee')
              .length === 1
              ? (params.cellData || []).filter(
                  cell => cell.role === 'awardee',
                )[0].name
              : ''
        }

        const separator = admin && secondRole !== '' ? ', ' : ''
        return (
          <>
            <strong>{admin}</strong>
            {`${separator}${secondRole}`}
          </>
        )
      },
      dynamicHeight: true,
      dataKey: 'teams',
      disableSort: true,
      label: 'Organization Roles',
    },
    {
      cellRenderer: () => ({ cellData, rowData }) => {
        if (cellData === 'disabled') {
          return (
            <RoundIcon background="#E76218" color="#fff" title="Disabled">
              x
            </RoundIcon>
          )
        }

        if (cellData === 'enabled') {
          return (
            <RoundIcon background="#90D006" color="#fff" title="Accepted">
              check
            </RoundIcon>
          )
        }

        if (cellData === 'unverified') {
          return (
            <RoundIcon background="#FFB800" color="#fff" title="Pending">
              more-horizontal
            </RoundIcon>
          )
        }

        return null
      },
      dataKey: 'status',
      disableSort: true,
      label: 'Status',
      width: 500,
    },
  ]

  const { s } = useContext(ConstantsContext)

  // eslint-disable-next-line consistent-return
  const setRowStyle = ({ index }) => {
    if (data?.getOrganisation?.users?.results[index]) {
      const { status } = data.getOrganisation.users.results[index]

      if (status === 'disabled')
        return {
          color: '#616161',
          background: 'rgb(247, 247, 247)',
        }
    }
  }

  return (
    <Root>
      <SecondaryMenu
        navLinkComponents={[<InviteUser organization={organisationId} />]}
        // navLinkComponents={[
        //   <OrganizationFilter
        //     changeFilterValue={organisationId => {
        //       props.history.push(`/admin/users/${organisationId}`)
        //     }}
        //     organisationId={organisationId}
        //   />,
        // ]}
        navLinkComponentsRight={[
          <Search searchValue={searchValue} setSearchValue={setSearchValue} />,
        ]}
      />
      <br />

      {!loading && (
        <TableWithToolbar
          query={query.GET_ORGANISATION_USERS}
          target="getOrganisation.users"
          toolBarProps={{
            organization: data?.getOrganisation,
            teams,
            users: data?.getOrganisation?.users?.results,
          }}
          tools={[UpdateStatusBulk, UpdateTeamsBulk]}
          variables={variables}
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
              dataTable={data}
              deferredMeasurementCache={cache}
              key="usersPage"
              loadedData={loadedData}
              noDataMessage={s('pages.noUsers')}
              onColumnClick={props => {
                if (props.dataKey === 'id') props.event.stopPropagation()
              }}
              onRowClick={({ rowData, index, data }) => {
                setRowModal({
                  index,
                  data,
                  ...rowData,
                })
              }}
              query={query.GET_ORGANISATION_USERS}
              rowStyle={setRowStyle}
              selectedRows={selectedRows}
              setSelectedRows={setSelectedRows}
              target="getOrganisation.users"
              variables={variables}
            />
          )}
        </TableWithToolbar>
      )}
      {rowModal ? (
        <UsersModal
          editMode
          organisation={data?.getOrganisation}
          rowData={rowModal}
          setRowData={setRowModal}
          teams={teams}
        />
      ) : null}
    </Root>
  )
}

export default UsersTab
