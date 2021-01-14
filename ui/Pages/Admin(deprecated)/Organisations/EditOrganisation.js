/* eslint-disable react/prop-types */

import React from 'react'
import styled from 'styled-components'

import { Tabs as OriginalTabs } from '../../../components'
import { OrganizationUsersTab } from '../Users'
import SettingsOrganisation from './SettingsOrganisation'

const Tabs = styled(OriginalTabs)`
  display: flex;
  flex-direction: column;
  height: 100%;

  > div:last-child {
    flex-grow: 1;
  }
`

const EditOrganisationPage = ({
  match: {
    params: { organisationId },
  },
}) => {
  const sections = [
    {
      key: '#settings',
      label: 'Settings',
      dataTestId: 'settings-tab',
      content: <SettingsOrganisation organisationId={organisationId} />,
    },
    {
      key: '2',
      label: 'Metadata templates',
      dataTestId: 'metadata-templates-tab',
      content: <div />,
    },
    {
      key: '#users',
      label: 'Users',
      dataTestId: 'users-tab',
      content: <OrganizationUsersTab organisationId={organisationId} />,
    },
  ]

  return (
    <Tabs
      // eslint-disable-next-line no-restricted-globals
      activeKey={location.hash === '' ? '#settings' : location.hash}
      tabItems={sections}
    />
  )
}

export default EditOrganisationPage
