import React from 'react'
import styled from 'styled-components'
import { Tabs as UITabs } from '@pubsweet/ui'
import { override, th } from '@pubsweet/ui-toolkit'
import { OrganizationTable } from './Datatable'

const Root = styled.div`
  display: flex;
  flex-direction: column;
  ${override('ui.Organization')};
`

const AdminPage = () => (
  <Root>
    <OrganizationTable />,
  </Root>
)

export default AdminPage
