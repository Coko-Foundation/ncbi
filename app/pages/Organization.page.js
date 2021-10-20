import React, { useContext, useEffect } from 'react'
import { useHistory, useParams } from 'react-router-dom'
import { useQuery, useMutation } from '@apollo/client'
import { cloneDeep } from 'lodash'

import CurrentUserContext from '../userContext'
import { GET_ORGANIZATION, SAVE_BOOK_SETTINGS_TEMPLATE } from '../graphql'

import { Notification } from '../../ui/components'
import { Spinner } from '../../ui/components/common'
import { Organization as OrganizationUI } from '../../ui/Pages'
import OrganizationAccess from '../../ui/Pages/Dashboard/OrganizationAccess'
import useMenu from '../../ui/common/useMenu'
import { bookAPIToBookSettings, bookSettingsToBookAPI } from './_helpers'

const Organization = () => {
  const history = useHistory()
  const { organizationId } = useParams()
  const { currentUser } = useContext(CurrentUserContext)

  // QUERIES

  const { loading, data } = useQuery(GET_ORGANIZATION, {
    variables: { id: organizationId },
  })

  const organization = data?.getOrganisation

  // MUTATIONS

  const [saveTemplate, { loading: isSavingBookSettings }] = useMutation(
    SAVE_BOOK_SETTINGS_TEMPLATE,
  )

  const saveTemplateFn = (templateId, type, isCustom, values) => {
    return saveTemplate({
      variables: {
        input: {
          isCustom,
          templateId,
          organizationId,
          type,
          values: bookSettingsToBookAPI(values),
        },
      },
    })
      .then(() => {
        Notification({
          type: 'success',
          title: 'Success',
          message: 'Template successfully saved',
        })
      })
      .catch(error => {
        console.error(error)

        Notification({
          message: `Could not save template: ${error.message}`,
          type: 'danger',
          title: 'Error',
        })
      })
  }

  // AUTH

  const {
    orgAdminForOrganisation,
    editorForOrganisation,
    isPDF2XMLVendor,
    isSysAdmin,
  } = currentUser.auth

  const isOrgAdmin = orgAdminForOrganisation.includes(organization?.id)
  const isEditor = editorForOrganisation.includes(organization?.id)

  const canCreateBookCollection = isSysAdmin || isOrgAdmin || isEditor
  const canViewSettingsTab = isSysAdmin || isOrgAdmin
  const canViewMetadataTab = isSysAdmin || isOrgAdmin
  const canViewUsersTab = isSysAdmin || isOrgAdmin || isEditor
  const canViewBooksCollectionsTab = true
  const canViewBookSettingsTemplatesTab = isSysAdmin

  // MENU

  const setPageMenu = useMenu()

  useEffect(() => {
    setPageMenu({
      payload: {
        page: [
          <strong key="title">{organization?.name}</strong>,
          !isSysAdmin ? <OrganizationAccess key="organization-access" /> : null,
        ],
        pushRightAfter: 2,
      },
      type: 'update',
    })
  }, [organization])

  // LOCALSTORAGE

  // Handle saving last visited tab in localstorage
  const savedTabKey = localStorage.getItem(`${organization?.id}-tab-key`)

  const handleChangeTab = key => {
    localStorage.setItem(`${organization.id}-tab-key`, key)
  }

  // UI

  const handleCreateBook = () => {
    history.push(`/organizations/${organization.id}/createBook`)
  }

  if (loading) return <Spinner pageLoader />

  if (!data?.getOrganisation) {
    console.error('No data')
    return null
  }

  // transform template values from API to form
  const organizationTransformed = cloneDeep(organization)
  organizationTransformed.bookSettingsTemplates = {}

  Object.keys(organization.bookSettingsTemplates).forEach(key => {
    if (key === '__typename') return
    const template = organization.bookSettingsTemplates[key]

    const {
      values,
      id,
      isCustom,
      templateType,
      domainId,
      domainName,
    } = template

    organizationTransformed.bookSettingsTemplates[key] = {
      values: bookAPIToBookSettings(values),
      id,
      isCustom,
      templateType,
      domainId,
      domainName,
    }
  })

  const { pdf, word, xml } = organization.settings

  const showCreateNewBook =
    (pdf || word || xml) && (isSysAdmin || isOrgAdmin || isEditor)

  return (
    <OrganizationUI
      canCreateBookCollection={canCreateBookCollection}
      canViewBooksCollectionsTab={canViewBooksCollectionsTab}
      canViewBookSettingsTemplatesTab={canViewBookSettingsTemplatesTab}
      canViewMetadataTab={canViewMetadataTab}
      canViewSettingsTab={canViewSettingsTab}
      canViewUsersTab={canViewUsersTab}
      isEditor={isEditor}
      isOrgAdmin={isOrgAdmin}
      isPDF2XMLVendor={isPDF2XMLVendor}
      isSavingBookSettings={isSavingBookSettings}
      isSysAdmin={isSysAdmin}
      onChangeTab={handleChangeTab}
      onClickCreateBook={handleCreateBook}
      organization={organizationTransformed}
      savedTabKey={savedTabKey}
      saveTemplate={saveTemplateFn}
      showCreateNewBook={showCreateNewBook}
    />
  )
}

Organization.propTypes = {}

Organization.defaultProps = {}

export default Organization
