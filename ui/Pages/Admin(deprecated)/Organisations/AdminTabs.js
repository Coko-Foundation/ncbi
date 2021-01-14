/* eslint-disable no-unused-vars */
/* eslint-disable no-shadow */
/* eslint-disable no-debugger */
/* eslint-disable react/prop-types */
/* eslint-disable sort-keys */
import React, { useContext } from 'react'
import styled from 'styled-components'

import { Tabs as OriginalTabs } from '../../../components'
import ConstantsContext from '../../../../app/constantsContext'
import { AllUsersTab } from '../Users'
import OrganisationsPage from './OrganisationsPage'
import useMenu from '../../../common/useMenu'
import CurrentUserContext from '../../../../app/userContext'

const Tabs = styled(OriginalTabs)`
  display: flex;
  flex-direction: column;
  height: 100%;

  > div:last-child {
    flex-grow: 1;
  }
`

const AdminTabs = props => {
  const { s } = useContext(ConstantsContext)
  const { currentUser } = useContext(CurrentUserContext)
  let sections = [
    {
      key: '#main',
      label: 'Organisations',
      content: <OrganisationsPage props={props} />,
    },
  ]

  if (currentUser?.admin) {
    sections = [
      {
        key: '#main',
        label: 'Organizations',
        dataTestId: 'urganizations-tab',
        content: <OrganisationsPage props={props} />,
      },
      {
        key: '#users',
        label: 'Users',
        dataTestId: 'users-tab',
        content: <AllUsersTab />,
      },
      {
        key: '#errors',
        dataTestId: 'error-management-tab',
        label: 'Error management',
        content: <div />,
      },
    ]
  }

  useMenu({
    pushRightAfter: 1,
  })

  return (
    <Tabs
      // eslint-disable-next-line no-restricted-globals
      activeKey={location.hash === '' ? '#main' : location.hash}
      tabItems={sections}
    />
  )
}

export default AdminTabs
