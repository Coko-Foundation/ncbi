/* eslint-disable no-shadow */
/* eslint-disable spaced-comment */
/* eslint-disable no-unused-vars */
/* eslint-disable no-debugger */
/* eslint-disable react/prop-types */
/* eslint-disable sort-keys */
import React, { useState, useContext } from 'react'
import styled from 'styled-components'
import { Icon, TextField as uiTextField, Action } from '@pubsweet/ui'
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
import ConstantsContext from '../../../../app/constantsContext'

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
      data-test-id="search"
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

const UsersPage = props => {
  const { organization } = props.match.params
  const [searchValue, setSearchValue] = useState('')
  const [rowModal, setRowModal] = useState()

  const variables = initialValues({ organization, searchValue })

  const { loading, data } = useQuery(query.GET_ORGANISATION_USERS, {
    notifyOnNetworkStatusChange: true,
    variables,
  })

  const teams =
    data && data.getOrganisation.teams.filter(team => team.role !== 'user')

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
        const admin =
          (params.cellData || []).filter(
            cell => cell.role === 'adminOrganisation',
          ).length === 1
            ? 'Admin '
            : ''
        const editor =
          (params.cellData || []).filter(cell => cell.role === 'editor')
            .length === 1
            ? 'Editor'
            : ''
        const separator = (params.cellData || []).length === 3 ? ', ' : ''
        return (
          <>
            <strong>{admin}</strong>
            {` ${separator}${editor}`}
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

  useMenu({
    pushRightAfter: 1,
    page: [
      <Action active to={`/admin/users/${organization}`}>
        {s('pages.users')}
      </Action>,
    ],
  })
  // eslint-disable-next-line consistent-return
  const setRowStyle = ({ index }) => {
    if (
      data &&
      data.getOrganisation &&
      data.getOrganisation.users &&
      data.getOrganisation.users.results[index]
    ) {
      const { status } = data.getOrganisation.users.results[index]

      if (status === 'disabled')
        return {
          color: '#616161',
          background: 'rgb(247, 247, 247)',
        }
    }
  }

  return (
    <>
      <SecondaryMenu
        navLinkComponents={[
          <OrganizationFilter
            changeFilterValue={organisationId => {
              props.history.push(`/admin/users/${organisationId}`)
            }}
            organisationId={organization}
          />,
        ]}
        navLinkComponentsRight={[
          <Search searchValue={searchValue} setSearchValue={setSearchValue} />,
        ]}
      />
      <Root>
        {!loading && (
          <TableWithToolbar
            query={query.GET_ORGANISATION_USERS}
            target="getOrganisation.users"
            toolBarProps={{
              organisationId: organization,
              teams,
              users:
                data &&
                data.getOrganisation &&
                data.getOrganisation.users &&
                data.getOrganisation.users.results,
            }}
            tools={[UpdateTeamsBulk, UpdateUsersBulk]}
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
                  setRowModal(
                    Object.assign(
                      {
                        index,
                        data,
                      },
                      rowData,
                    ),
                  )
                }}
                rowStyle={setRowStyle}
                selectedRows={selectedRows}
                setSelectedRows={setSelectedRows}
              />
            )}
          </TableWithToolbar>
        )}
        {rowModal ? (
          <UsersModal
            editMode
            organizationName={
              data && data.getOrganisation && data.getOrganisation.name
            }
            rowData={rowModal}
            setRowData={setRowModal}
            teams={teams}
          />
        ) : null}
      </Root>
    </>
  )
}

export default UsersPage
