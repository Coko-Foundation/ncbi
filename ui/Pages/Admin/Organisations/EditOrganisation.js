/* eslint-disable react/prop-types */
import React from 'react'
import { Tabs } from '../../../components'
import UsersTab from '../Users/UsersTab'
import SettingsOrganisation from './SettingsOrganisation'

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
      content: <UsersTab organisationId={organisationId} />,
    },
  ]

  return (
    <>
      <Tabs
        // eslint-disable-next-line no-restricted-globals
        activeKey={location.hash === '' ? '#settings' : location.hash}
        tabItems={sections}
      />
    </>
  )
}

export default EditOrganisationPage
