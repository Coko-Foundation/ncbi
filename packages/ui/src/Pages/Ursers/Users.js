import React from 'react'
import styled from 'styled-components'
import { override } from '@pubsweet/ui-toolkit'
import { TextField } from '@pubsweet/ui'
import query from './graphql/queries'
import { Table } from './Datatable'
import useApplyMenu from '../../common/useApplyMenu'

const Root = styled.div`
  display: flex;
  ${override('ui.Users')};
`

const columns = [
  {
    cellRenderer: 'checkbox',
    checkBoxFn: item => {
      console.log(item, 'checkbox')
    },
    dataKey: 'id',
    disableSort: true,
    headerRenderer: 'checkbox',
    headerRowRenderer: 'checkbox',
    width: '50',
  },
  {
    dataKey: 'name',
    disableSort: true,
    label: 'Given Name',
  },
  {
    dataKey: 'name',
    disableSort: true,
    label: 'Surname',
  },
  {
    dataKey: 'name',
    disableSort: true,
    label: 'Username',
  },
  {
    dataKey: 'email',
    disableSort: true,
    label: 'E-mail',
  },
  {
    dataKey: 'email',
    disableSort: true,
    label: 'Organization',
  },
]

const UsersPage = () => {
  useApplyMenu([
    <TextField
      placeholder="Search"
      // onChange={event => setState({ value: event.target.value })}
    />,
  ])
  return (
    <Root>
      <Table
        columns={columns}
        perPage={10}
        query={query.GET_USERS}
        target="getOrganisations"
      />
    </Root>
  )
}
export default UsersPage
