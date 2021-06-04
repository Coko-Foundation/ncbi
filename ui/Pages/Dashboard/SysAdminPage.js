import React, { useContext } from 'react'
import styled from 'styled-components'
import { BooksCollectionsPage, OrganisationsList, AllUsersTab } from './Tabs'
import { Tabs } from '../../components'
import CurrentUserContext from '../../../app/userContext'

const Root = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;
  width: 100%;

  > div:first-child {
    flex-grow: 1;
  }
`

const SysAdminPage = props => {
  const { currentUser } = useContext(CurrentUserContext)

  const { isPDF2XMLVendor } = currentUser.auth

  const BooksCollectionsTab = {
    key: '#books-collections',
    label: 'Books and collections',
    content: (
      <BooksCollectionsPage
        isPDF2XMLVendor={currentUser?.auth.isPDF2XMLVendor}
        props={props}
      />
    ),
  }

  const sections = [
    BooksCollectionsTab,
    {
      key: '#organizations',
      label: 'Organizations',
      content: <OrganisationsList props={props} />,
    },
    {
      key: '#users',
      label: 'Users',
      content: <AllUsersTab props={props} />,
    },
    {
      key: '#error_managment',
      label: 'Error management',
      content: <div>Error management content</div>,
    },
  ]

  return (
    <Root>
      <Tabs
        // eslint-disable-next-line no-restricted-globals
        activeKey={location.hash || sections[0].key}
        tabItems={isPDF2XMLVendor ? [BooksCollectionsTab] : sections}
      />
    </Root>
  )
}

export default SysAdminPage
