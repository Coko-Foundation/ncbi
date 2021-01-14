import React from 'react'
import styled from 'styled-components'
import { BooksCollectionsPage, OrganisationsList, AllUsersTab } from './Tabs'
import { Tabs as OriginalTabs } from '../../components'

const Tabs = styled(OriginalTabs)`
  display: flex;
  flex-direction: column;
  height: 100%;

  > div:last-child {
    flex-grow: 1;
  }
`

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
  const sections = [
    {
      key: '#books-collections',
      label: 'Books and collections',
      content: <BooksCollectionsPage props={props} />,
    },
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
        tabItems={sections}
      />
    </Root>
  )
}

export default SysAdminPage
