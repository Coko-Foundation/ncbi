/* eslint-disable react/prop-types */
import React, { useContext, useEffect } from 'react'
import styled from 'styled-components'
import { useQuery } from '@apollo/client'
import {
  BooksCollectionsPage,
  SettingsOrganization,
  OrganizationUsersTab,
} from './Tabs'

import OrganizationAccess from './OrganizationAccess'
import query from './graphql'
import ConstantsContext from '../../../app/constantsContext'
import CurrentUserContext from '../../../app/userContext'
import { Tabs } from '../../components'
import useMenu from '../../common/useMenu'

const Root = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;
  width: 100%;

  > div:first-child {
    flex-grow: 1;
  }
`

const UserPage = props => {
  const {
    match: {
      params: { organizationid },
    },
  } = props

  const { loading, data: organization } = useQuery(query.GET_ORGANISATION, {
    variables: { id: organizationid },
  })

  const { s } = useContext(ConstantsContext)
  const { currentUser } = useContext(CurrentUserContext)

  const {
    orgAdminForOrganisation,
    editorForOrganisation,
    isSysAdmin: isAdmin,
    isPDF2XMLVendor,
  } = currentUser.auth

  const isOrgAdmin = orgAdminForOrganisation.includes(organizationid)

  const isEditor = editorForOrganisation.includes(organizationid)
  const canCreateBookCollection = isAdmin || isOrgAdmin || isEditor

  const setPageMenu = useMenu()

  useEffect(() => {
    if (organization?.getOrganisation) {
      setPageMenu({
        payload: {
          page: [
            <strong key="title">{organization?.getOrganisation.name}</strong>,
            !isAdmin ? (
              <OrganizationAccess
                currentUser={currentUser}
                key="organization-access"
              />
            ) : null,
          ],
          pushRightAfter: 2,
        },
        type: 'update',
      })
    }
  }, [JSON.stringify(organization)])

  const booksCollectionsTab = {
    key: '#books-collections',
    label: 'Books and collections',
    content: (
      <BooksCollectionsPage
        canCreateBookCollection={canCreateBookCollection}
        isPDF2XMLVendor={currentUser?.auth.isPDF2XMLVendor}
        organization={organization?.getOrganisation}
        props={props}
      />
    ),
  }

  const organizationUsersTab = {
    key: '#orgusers',
    label: 'Users',
    content: (
      <OrganizationUsersTab
        organisationId={organization?.getOrganisation.id}
        props={props}
      />
    ),
  }

  const settingsTab = {
    key: '#settings',
    label: 'Settings',
    content: (
      <SettingsOrganization
        organization={organization?.getOrganisation}
        props={props}
      />
    ),
  }

  const metadataTab = {
    key: '#metadataContent',
    label: 'Metadata Content ',
    content: (
      <div organization={organization?.getOrganisation}>Metadata content</div>
    ),
  }

  const orgUsersTab = {
    key: '#orgusers',
    label: 'Users',
    content: (
      <OrganizationUsersTab
        organisationId={organization?.getOrganisation.id}
        props={props}
      />
    ),
  }

  if (loading) return <span>{s('utils.loading')}</span>
  let returnSections = [booksCollectionsTab]

  if (isAdmin || isOrgAdmin) {
    returnSections = [
      booksCollectionsTab,
      settingsTab,
      metadataTab,
      orgUsersTab,
    ]
  } else if (isEditor) {
    returnSections = [booksCollectionsTab, organizationUsersTab]
  } else if (isPDF2XMLVendor) {
    returnSections = [booksCollectionsTab]
  }

  /* Handle saving last tab in localstorage */
  const organizationId = organization?.getOrganisation.id

  const activeKey =
    localStorage.getItem(`${organizationId}-tab-key`) || returnSections[0].key

  const handleChangeTab = key =>
    localStorage.setItem(`${organizationId}-tab-key`, key)

  return (
    <Root>
      <Tabs
        activeKey={activeKey}
        onChangeTab={handleChangeTab}
        tabItems={returnSections}
      />
    </Root>
  )
}

export default UserPage
