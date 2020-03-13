import React from 'react'
import styled from 'styled-components'
import { override } from '@pubsweet/ui-toolkit'
import GET_ORGANISATIONS from './graphql/queries'
import { OrganizationTable } from './Datatable'

const Root = styled.div`
  display: flex;
  flex-direction: column;
  ${override('ui.Organization')};
`

const columns = [
  {
    cellRenderer: 'checkbox',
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
    // width: '100',
  },
  {
    dataKey: 'name',
    disableSort: true,
    label: 'E-mail',
    // width: '100',
  },
]
const AdminPage = () => (
  <Root>
    <OrganizationTable columns={columns} query={GET_ORGANISATIONS} />,
  </Root>
)

export default AdminPage
