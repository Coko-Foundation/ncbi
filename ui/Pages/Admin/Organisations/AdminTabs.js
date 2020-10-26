/* eslint-disable no-unused-vars */
/* eslint-disable no-shadow */
/* eslint-disable no-debugger */
/* eslint-disable react/prop-types */
/* eslint-disable sort-keys */
import React, { useContext } from 'react'
import { Tabs } from '../../../components'
import ConstantsContext from '../../../../app/constantsContext'
import { UsersTab } from '../Users'
import OrganisationsPage from './OrganisationsPage'
import useMenu from '../../../common/useMenu'
import CurrentUserContext from '../../../../app/userContext'

const AdminTabs = props => {
  const { s } = useContext(ConstantsContext)
  const { currentUser } = useContext(CurrentUserContext)
  let sections = [
    {
      key: '1',
      label: 'Organisations',
      content: <OrganisationsPage props={props} />,
    },
  ]

  if (currentUser?.admin) {
    sections = [
      {
        key: '1',
        label: 'Organizations',
        dataTestId: 'urganizations-tab',
        content: <OrganisationsPage props={props} />,
      },
      {
        key: '2',
        label: 'Users',
        dataTestId: 'users-tab',
        content: <div />, // <UsersTab organisation={null} />,
      },
      {
        key: '3',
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
    <>
      <Tabs activeKey="1" tabItems={sections} />
    </>
  )
}

export default AdminTabs
