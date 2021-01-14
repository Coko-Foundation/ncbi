// const UsersTab = ({ organization, props }) => {/* eslint-disable react/jsx-key */
/* eslint-disable no-shadow */
/* eslint-disable spaced-comment */
/* eslint-disable no-unused-vars */
/* eslint-disable no-debugger */
/* eslint-disable react/prop-types */
/* eslint-disable sort-keys */
/* stylelint-disable declaration-no-important */
import React, { useState, useContext, useEffect } from 'react'
import styled from 'styled-components'
import { Icon, TextField as uiTextField, Action } from '@pubsweet/ui'
import { CellMeasurerCache } from 'react-virtualized'
import { assign, omit, cloneDeep } from 'lodash'
import { useQuery } from '@apollo/client'
import query from '../graphql'
import { Table } from '../../../components/Datatable'
import { UpdateStatusBulk, UpdateTeamsBulk } from '../BulkActions'
import UsersModal from '../Modals/UserModal'
import { TableWithToolbar, SecondaryMenu } from '../../../components'
import ConstantsContext from '../../../../app/constantsContext'
import InviteUser from '../Modals/InviteUser'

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
  location.hash = 'orgusers'
  const [searchValue, setSearchValue] = useState('')
  const [rowModal, setRowModal] = useState()

  const variables = initialValues({
    organization: organisationId,
    searchValue,
  })

  const { loading, data: orgData } = useQuery(query.GET_ORGANISATION_USERS, {
    // notifyOnNetworkStatusChange: true,
    variables,
  })

  const teams = orgData?.getOrganisation.teams

  useEffect(() => {
    if (rowModal && rowModal.id) {
      setRowModal({
        ...orgData?.getOrganisation?.users.results.find(
          x => x.id === rowModal.id,
        ),
        data: orgData?.getOrganisation?.users.results,
        index: rowModal.index,
        teams,
        organisation: rowModal.organisation,
      })
    }
  }, [JSON.stringify(orgData)])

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
        const isPublisher =
          orgData?.getOrganisation.settings.type === 'publisher'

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
        const status = (teams || [])
          .find(tm => tm.role === 'user')
          ?.members?.find(mb => mb.user.id === rowData.id)?.status

        if (cellData === 'disabled') {
          return (
            <RoundIcon background="#E76218" color="#fff" title="Disabled">
              x
            </RoundIcon>
          )
        }

        if (status === 'enabled') {
          return (
            <RoundIcon background="#90D006" color="#fff" title="Accepted">
              check
            </RoundIcon>
          )
        }

        if (status === 'unverified') {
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
    if (orgData?.getOrganisation?.users?.results[index]) {
      const { status } = orgData.getOrganisation.users.results[index]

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
        navLinkComponents={[
          <InviteUser key={1} organization={organisationId} />,
        ]}
        // navLinkComponents={[
        //   <OrganizationFilter
        //     changeFilterValue={organisationId => {
        //       props.history.push(`/admin/users/${organisationId}`)
        //     }}
        //     organisationId={organisationId}
        //   />,
        // ]}
        navLinkComponentsRight={[
          <Search
            key={2}
            searchValue={searchValue}
            setSearchValue={setSearchValue}
          />,
        ]}
      />
      <br />

      {!loading && (
        <TableWithToolbar
          query={query.GET_ORGANISATION_USERS}
          target="getOrganisation.users"
          toolBarProps={{
            organization: orgData?.getOrganisation,
            teams: orgData?.getOrganisation.teams,
            users: orgData?.getOrganisation?.users?.results,
          }}
          tools={{ left: [UpdateStatusBulk, UpdateTeamsBulk] }}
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
              dataTable={orgData}
              deferredMeasurementCache={cache}
              key="usersPage"
              loadedData={loadedData}
              noDataMessage={s('pages.noUsers')}
              onColumnClick={props => {
                if (props.dataKey === 'id') props.event.stopPropagation()
              }}
              onRowClick={({ rowData, index, data }) => {
                if (orgData?.getOrganisation?.teams) {
                  setRowModal({
                    index,
                    data,
                    teams,
                    ...omit(rowData, ['teams']),
                    organisation: orgData?.getOrganisation,
                  })
                }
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
      {rowModal && (
        <UsersModal
          editMode
          rowData={cloneDeep(rowModal)}
          setRowData={setRowModal}
        />
      )}
    </Root>
  )
}

export default UsersTab
