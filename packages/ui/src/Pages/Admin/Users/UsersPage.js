/* eslint-disable spaced-comment */
/* eslint-disable no-unused-vars */
/* eslint-disable no-debugger */
/* eslint-disable react/prop-types */
/* eslint-disable sort-keys */
import React, { useState, useEffect } from 'react'
import styled from 'styled-components'
import { useHistory } from 'react-router-dom'
import { th } from '@pubsweet/ui-toolkit'
import { Icon, TextField as uiTextField, Action } from '@pubsweet/ui'
import { v4 as uuidv4 } from 'uuid'
import { CellMeasurerCache } from 'react-virtualized'
import { useQuery } from '@apollo/react-hooks'
import query from '../graphql'
import { Table } from '../../../components/Datatable'
import UpdateUsersBulk from './UpdateBulk'
import UpdateTeamsBulk from './UpdateTeamsBulk'
import UsersModal from './Modals/UserModal'
import { TableWithToolbar, SecondaryMenu } from '../../../components'
import useMenu from '../../../common/useMenu'
import { OrganizationFilter } from '../../Filters'

//#region Styles
const Root = styled.div`
  display: flex;
`
const Title = styled.span`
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

const RoundIcon = styled(Icon)`
  border-radius: 50%;
  background: ${props => props.background};
`

//#endregion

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

const cache = new CellMeasurerCache({
  fixedWidth: true,
  minHeight: 40,
})

const UsersPage = props => {
  const { organization } = props.match.params
  const [uuidTable, refetchData] = useState(uuidv4())
  const [searchValue, setSearchValue] = useState('')
  const [organisationId, changeFilterValue] = useState(organization)

  const { loading, data } = useQuery(query.GET_ORGANISATION, {
    notifyOnNetworkStatusChange: true,
    variables: { id: organisationId },
  })
  const teams =
    data && data.getOrganisation.teams.filter(team => team.role !== 'user')

  const columns = [
    {
      cellRenderer: () => ({ ...params }) => (
        <UsersModal
          cellData={params.cellData}
          editMode
          organisationId={organisationId}
          refetchData={refetchData}
          rowData={params.rowData}
          teams={teams}
        >
          {params.cellData}
        </UsersModal>
      ),
      dataKey: 'givenName',
      disableSort: true,
      label: 'Given Name',
      dynamicHeight: true,
      flexShrink: 0,
      flexGrow: 0,
      width: 400,
    },
    {
      cellRenderer: () => ({ ...params }) => (
        <UsersModal
          cellData={params.cellData}
          editMode
          organisationId={organisationId}
          refetchData={refetchData}
          rowData={params.rowData}
          teams={teams}
        >
          {params.cellData}
        </UsersModal>
      ),
      dataKey: 'surname',
      disableSort: true,
      label: 'Surname',
    },
    {
      cellRenderer: () => ({ ...params }) => (
        <UsersModal
          cellData={params.cellData}
          editMode
          organisationId={organisationId}
          refetchData={refetchData}
          rowData={params.rowData}
          searchInput
          teams={teams}
        >
          {params.cellData}
        </UsersModal>
      ),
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
      cellRenderer: () => ({ ...params }) =>
        (params.cellData || [])
          .filter(cell => cell.role !== 'user')
          .map((item, index) => {
            const separator =
              index + 1 ===
              (params.cellData || []).filter(cell => cell.role !== 'user')
                .length
                ? ''
                : ', '

            return item.role === 'adminOrganisation' ? (
              <strong>Admin{separator} </strong>
            ) : (
              `${item.name}${separator}`
            )
          }),
      dynamicHeight: true,
      dataKey: 'teams',
      disableSort: true,
      label: 'Roles',
    },
    {
      cellRenderer: () => ({ cellData, rowData }) => {
        if (!rowData.status && rowData.verified) {
          return (
            <RoundIcon background="#E76218" color="#fff" title="Disabled">
              x
            </RoundIcon>
          )
        }

        return cellData ? (
          <RoundIcon background="#90D006" color="#fff" title="Accepted">
            check
          </RoundIcon>
        ) : (
          <RoundIcon background="#FFB800" color="#fff" title="Pending">
            more-horizontal
          </RoundIcon>
        )
      },
      dataKey: 'verified',
      disableSort: true,
      label: 'Status',
      width: 500,
    },
  ]

  useMenu({
    pushItemsRight: 1,
    page: [<Action to={`/admin/users/${organisationId}`}>Users</Action>],
  })
  const history = useHistory()
  // todo : change url
  // useEffect(() => {
  //   history.push('/admin/users/' + organisationId)
  // }, [organisationId])

  if (loading) return null
  return (
    <>
      <SecondaryMenu
        navLinkComponents={[
          <OrganizationFilter
            changeFilterValue={changeFilterValue}
            organisationId={organisationId}
          />,
        ]}
        navLinkComponentsRight={[
          <SearchMenu
            triggerSearch={value => {
              setSearchValue(value)
              refetchData(uuidv4())
            }}
          />,
        ]}
      />
      <Root>
        <TableWithToolbar
          toolBarProps={{
            organisationId,
            teams,
          }}
          tools={[UpdateTeamsBulk, UpdateUsersBulk]}
        >
          {({ checkboxColumn }) => (
            <Table
              columns={[checkboxColumn].concat(columns)}
              deferredMeasurementCache={cache}
              key="usersPage"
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

export default UsersPage
