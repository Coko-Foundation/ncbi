import React, { useContext } from 'react'
import { useHistory, useParams, Redirect } from 'react-router-dom'
import { useQuery, useLazyQuery, useMutation } from '@apollo/client'
import { cloneDeep } from 'lodash'

import CurrentUserContext from '../userContext'
import {
  GET_ORGANIZATION,
  ORGANIZATION_TEMPLATES,
  SAVE_BOOK_SETTINGS_TEMPLATE,
} from '../graphql'

import { Notification } from '../../ui/components'
import { Organization as OrganizationUI } from '../../ui/Pages'
import {
  bookAPIToBookSettings,
  bookSettingsToBookAPI,
  getAccessedOrganizations,
} from './_helpers'

const Organization = () => {
  const history = useHistory()
  const { organizationId } = useParams()
  const { currentUser } = useContext(CurrentUserContext)

  const accesedOrgs = getAccessedOrganizations(currentUser)

  // redirect if is not System admin or PDF2XMLVendor AND has not accaec specifically on that organization
  if (
    !(currentUser?.auth.isSysAdmin || currentUser?.auth.isPDF2XMLVendor) &&
    accesedOrgs.findIndex(x => x.id === organizationId) === -1
  ) {
    return <Redirect to="/organizations" />
  }

  // QUERIES

  const { loading, data } = useQuery(GET_ORGANIZATION, {
    variables: { id: organizationId },
  })

  const organization = data?.getOrganisation

  const [
    getTemplates,
    { loading: templatesLoading, data: templatesData },
  ] = useLazyQuery(ORGANIZATION_TEMPLATES, {
    variables: { id: organizationId },
  })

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

  const isOrgAdmin = orgAdminForOrganisation.includes(organizationId)
  const isEditor = editorForOrganisation.includes(organizationId)

  const canCreateBookCollection = isSysAdmin || isOrgAdmin || isEditor
  const canViewSettingsTab = isSysAdmin || isOrgAdmin
  const canViewMetadataTab = isSysAdmin || isOrgAdmin
  const canViewUsersTab = isSysAdmin || isOrgAdmin || isEditor
  const canViewBooksCollectionsTab = true
  const canViewBookSettingsTemplatesTab = isSysAdmin

  // LOCALSTORAGE

  // Handle saving last visited tab in localstorage
  const savedTabKey = localStorage.getItem(`${organizationId}-tab-key`)

  const handleChangeTab = key => {
    localStorage.setItem(`${organizationId}-tab-key`, key)
  }

  // UI

  const handleCreateBook = () => {
    history.push(`/organizations/${organizationId}/createBook`)
  }

  if (!loading && !organization) {
    console.error('No data')
    return null
  }

  let organizationTransformed = null
  let showCreateNewBook = false

  if (!loading && organization) {
    organizationTransformed = organization

    if (templatesData) {
      // transform template values from API to form
      const organizationWithTemplates = cloneDeep(templatesData.getOrganisation)
      const bookSettingsTemplates = {}

      Object.keys(organizationWithTemplates.bookSettingsTemplates).forEach(
        key => {
          if (key === '__typename') return
          const template = organizationWithTemplates.bookSettingsTemplates[key]

          const {
            values,
            id,
            isCustom,
            templateType,
            domainId,
            domainName,
          } = template

          bookSettingsTemplates[key] = {
            values: bookAPIToBookSettings(values),
            id,
            isCustom,
            templateType,
            domainId,
            domainName,
          }
        },
      )

      organizationTransformed = {
        ...organizationTransformed,
        bookSettingsTemplates,
      }
    }

    const { pdf, word, xml } = organization.settings

    showCreateNewBook =
      (pdf || word || xml) && (isSysAdmin || isOrgAdmin || isEditor)
  }

  return (
    <OrganizationUI
      canCreateBookCollection={canCreateBookCollection}
      canViewBooksCollectionsTab={canViewBooksCollectionsTab}
      canViewBookSettingsTemplatesTab={canViewBookSettingsTemplatesTab}
      canViewMetadataTab={canViewMetadataTab}
      canViewSettingsTab={canViewSettingsTab}
      canViewUsersTab={canViewUsersTab}
      getTemplates={getTemplates}
      isEditor={isEditor}
      isOrgAdmin={isOrgAdmin}
      isPDF2XMLVendor={isPDF2XMLVendor}
      isSavingBookSettings={isSavingBookSettings}
      isSysAdmin={isSysAdmin}
      loading={loading}
      loadingTemplates={templatesLoading}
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
