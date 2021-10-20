/* eslint-disable react/prop-types */
import React, { useContext } from 'react'
import { useHistory } from 'react-router-dom'
import styled from 'styled-components'

import { TableLocalData } from '../../components/Datatable'
import useMenu from '../../common/useMenu'
import ConstantsContext from '../../../app/constantsContext'
import CurrentUserContext from '../../../app/userContext'
import { NavBar } from '../../components'
import OrganizationAccess from './OrganizationAccess'

const Root = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
`

const OrganizationsPage = props => {
  const { s } = useContext(ConstantsContext)
  const { currentUser } = useContext(CurrentUserContext)
  const history = useHistory()

  useMenu({
    page: [
      <OrganizationAccess
        currentUser={currentUser}
        key="organization-access"
      />,
    ],
    pushRightAfter: 1,
  })

  const columns = [
    {
      cellRenderer: () => ({ cellData, rowData }) => <span>{cellData}</span>,
      dataKey: 'name',
      dynamicHeight: true,
      disableSort: true,
      label: 'Name',
    },
    {
      dataKey: 'email',
      disableSort: true,
      label: 'Email',
    },

    {
      cellRenderer: () => ({ cellData }) => (
        <span>
          {cellData.type.publisher && 'Publisher '}
          {cellData.type.funder && 'Funder'}
        </span>
      ),
      dataKey: 'settings',
      label: 'Type',
    },
  ]

  const getAccessedOrganizations = () => {
    const accessedORgs = currentUser.organisations.filter(x => {
      const userRole = x.teams.find(y => y.role === 'user')

      const member = userRole?.members.find(
        mem => mem.user.id === currentUser.id,
      )

      return member.status === 'enabled'
    })

    return accessedORgs
  }

  return (
    <Root>
      <div>
        <NavBar>Organizations</NavBar>
      </div>
      <TableLocalData
        columns={columns}
        dataTable={getAccessedOrganizations() || []}
        headerHeight={40}
        key="usersPage"
        noDataMessage={s('pages.noOrgAssigned')}
        onColumnClick={cprops => {
          if (cprops.dataKey === 'id') cprops.event.stopPropagation()
        }}
        onRowClick={({ rowData, index, data }) => {
          history.push(`/organizations/${rowData.id}`)
        }}
        rowHeight={40}
      />
    </Root>
  )
}

export default OrganizationsPage
