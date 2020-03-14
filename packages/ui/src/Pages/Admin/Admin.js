import React from 'react'
import styled from 'styled-components'
import { override } from '@pubsweet/ui-toolkit'
import query from './graphql/queries'
import { Table } from './Datatable'

const Root = styled.div`
  display: flex;
  ${override('ui.Organization')};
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
    label: 'Organisation',
  },
  {
    dataKey: 'email',
    disableSort: true,
    label: 'E-mail',
  },
]

const AdminPage = () => (
  <Root>
    <Table
      columns={columns}
      perPage={10}
      query={query.GET_ORGANISATIONS}
      target="getOrganisations"
    />
  </Root>
)

export default AdminPage
