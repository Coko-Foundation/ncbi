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
    // notifyOnNetworkStatusChange: true,
    variables: { id: organizationid },
  })

  const { s } = useContext(ConstantsContext)
  const { currentUser } = useContext(CurrentUserContext)

  const {
    orgAdminForOrganisation,
    editorForOrganisation,
    isSysAdmin: isAdmin,
  } = currentUser.auth

  const isOrgAdmin = orgAdminForOrganisation.includes(organizationid)

  const isEditor = editorForOrganisation.includes(organizationid)
  const canCreateBookCollection = isAdmin || isOrgAdmin || isEditor

  const hasAllTabRights = isAdmin || isOrgAdmin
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

  const sections = [
    {
      key: '#books-collections',
      label: 'Books and collections',
      content: (
        <BooksCollectionsPage
          canCreateBookCollection={canCreateBookCollection}
          organization={organization?.getOrganisation}
          props={props}
        />
      ),
    },
  ]

  const editorSections = [
    {
      key: '#books-collections',
      label: 'Books and collections',
      content: (
        <BooksCollectionsPage
          canCreateBookCollection={canCreateBookCollection}
          organization={organization?.getOrganisation}
          props={props}
        />
      ),
    },
    {
      key: '#orgusers',
      label: 'Users',
      content: (
        <OrganizationUsersTab
          organisationId={organization?.getOrganisation.id}
          props={props}
        />
      ),
    },
  ]

  const allSections = [
    {
      key: '#books-collections',
      label: 'Books and collections',
      content: (
        <BooksCollectionsPage
          canCreateBookCollection={canCreateBookCollection}
          organization={organization?.getOrganisation}
          props={props}
        />
      ),
    },
    {
      key: '#settings',
      label: 'Settings',
      content: (
        <SettingsOrganization
          organization={organization?.getOrganisation}
          props={props}
        />
      ),
    },

    {
      key: '#metadataContent',
      label: 'Metadata Content ',
      content: (
        <div organization={organization?.getOrganisation}>Metadata content</div>
      ),
    },
    {
      key: '#orgusers',
      label: 'Users',
      content: (
        <OrganizationUsersTab
          organisationId={organization?.getOrganisation.id}
          props={props}
        />
      ),
    },
  ]

  if (loading) return <span>{s('utils.loading')}</span>
  let returnSections = []

  if (hasAllTabRights) {
    returnSections = allSections
  } else if (isEditor) {
    returnSections = editorSections
  } else {
    returnSections = sections
  }

  return (
    <Root>
      <Tabs
        // eslint-disable-next-line no-restricted-globals
        activeKey={location.hash || sections[0].key}
        tabItems={returnSections}
      />
    </Root>
  )
}

export default UserPage
