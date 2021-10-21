import React, { useState } from 'react'
import PropTypes from 'prop-types'
import styled from 'styled-components'

import BookSettingsTemplateChooser from './BookSettingsTemplateChooser'
import { Spinner, Tabs } from '../../components'

import {
  BooksCollectionsPage,
  SettingsOrganization,
  OrganizationUsersTab,
} from './Tabs'

const Wrapper = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;
  width: 100%;

  > div {
    height: 100%;
  }
`

const Organization = props => {
  const {
    canCreateBookCollection,
    canViewBooksCollectionsTab,
    canViewMetadataTab,
    canViewSettingsTab,
    canViewBookSettingsTemplatesTab,
    canViewUsersTab,
    getTemplates,
    isEditor,
    isOrgAdmin,
    isPDF2XMLVendor,
    isSavingBookSettings,
    isSysAdmin,
    loading,
    loadingTemplates,
    onClickCreateBook,
    onChangeTab,
    organization,
    savedTabKey,
    saveTemplate,
    showCreateNewBook,
  } = props

  // store chosen template so that it doesn't disappear if you switch tabs
  const [chosenBookSettingsTemplate, setChosenBookSettingsTemplate] = useState(
    null,
  )

  const handleChooseBookSettingsTemplate = choice => {
    setChosenBookSettingsTemplate(choice)
  }

  if (loading) return <Spinner pageLoader />

  const { bookSettingsTemplates } = organization

  const booksCollectionsTab = {
    key: 'books-collections',
    label: 'Books and collections',
    content: (
      <BooksCollectionsPage
        canCreateBookCollection={canCreateBookCollection}
        isPDF2XMLVendor={isPDF2XMLVendor}
        onClickCreateBook={onClickCreateBook}
        organization={organization}
        // props={props}
        showCreateNewBook={showCreateNewBook}
      />
    ),
  }

  const organizationUsersTab = {
    key: 'orgusers',
    label: 'Users',
    content: (
      <OrganizationUsersTab organisationId={organization.id} props={props} />
    ),
  }

  const settingsTab = {
    key: 'settings',
    label: 'Settings',
    content: <SettingsOrganization organization={organization} props={props} />,
  }

  const metadataTab = {
    key: 'metadataContent',
    label: 'Metadata Content',
    content: <div organization={organization}>Metadata content</div>,
  }

  const bookSettingsTemplatesTab = {
    key: 'bookSettingsTemplates',
    label: 'Book Templates',
    content: (
      <BookSettingsTemplateChooser
        chapterProcessedTemplate={bookSettingsTemplates?.chapterProcessed}
        chosenTemplate={chosenBookSettingsTemplate}
        getTemplates={getTemplates}
        isEditor={isEditor}
        isOrgAdmin={isOrgAdmin}
        isSaving={isSavingBookSettings}
        isSysAdmin={isSysAdmin}
        loading={loadingTemplates}
        onChooseTemplate={handleChooseBookSettingsTemplate}
        saveTemplate={saveTemplate}
        wholeBookTemplate={bookSettingsTemplates?.wholeBook}
      />
    ),
  }

  return (
    <Wrapper>
      <Tabs
        activeKey={savedTabKey || 'books-collections'}
        onChangeTab={onChangeTab}
        tabItems={[
          canViewBooksCollectionsTab && booksCollectionsTab,
          canViewSettingsTab && settingsTab,
          canViewBookSettingsTemplatesTab && bookSettingsTemplatesTab,
          canViewMetadataTab && metadataTab,
          canViewUsersTab && organizationUsersTab,
        ].filter(Boolean)}
      />
    </Wrapper>
  )
}

Organization.propTypes = {
  canCreateBookCollection: PropTypes.bool.isRequired,
  canViewBooksCollectionsTab: PropTypes.bool.isRequired,
  canViewMetadataTab: PropTypes.bool.isRequired,
  canViewSettingsTab: PropTypes.bool.isRequired,
  canViewBookSettingsTemplatesTab: PropTypes.bool.isRequired,
  canViewUsersTab: PropTypes.bool.isRequired,
  getTemplates: PropTypes.func.isRequired,
  isEditor: PropTypes.bool.isRequired,
  isOrgAdmin: PropTypes.bool.isRequired,
  isPDF2XMLVendor: PropTypes.bool.isRequired,
  isSysAdmin: PropTypes.bool.isRequired,
  loading: PropTypes.bool.isRequired,
  loadingTemplates: PropTypes.bool.isRequired,
  onClickCreateBook: PropTypes.func.isRequired,
  onChangeTab: PropTypes.func.isRequired,
  saveTemplate: PropTypes.func.isRequired,
  showCreateNewBook: PropTypes.bool.isRequired,

  /* eslint-disable-next-line react/forbid-prop-types */
  organization: PropTypes.object,

  isSavingBookSettings: PropTypes.bool,
  savedTabKey: PropTypes.string,
}

Organization.defaultProps = {
  isSavingBookSettings: false,
  organization: null,
  savedTabKey: null,
}

export default Organization
