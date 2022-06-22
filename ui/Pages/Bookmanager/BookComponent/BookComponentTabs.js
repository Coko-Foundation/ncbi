/* eslint-disable react/prop-types */
import React, { useContext, useRef } from 'react'
import styled from 'styled-components'
import 'react-datepicker/dist/react-datepicker.css'

import { Tabs, ActionBar, Button } from '../../../components'
import { Files, Preview, ManageTeams, Errors, Metadata } from '.'
import IssuesTracker from './IssueTracker/IssueTracker'
import CurrentUserContext from '../../../../app/userContext'
import { isOnlyPreviewer, hasOneModifierRole } from '../../../common/userRights'
import { OpenIssuesIcon } from '../../../components/Icons'
import PermissionsGate from '../../../common/PermissionsGate'

import BookSettingsTab from '../Tabs/BookSettingsTab'
import BookMetadataTab from '../Tabs/BookMetadataTab'
import BookTeamsTab from '../Tabs/BookTeamsTab'

const Wrapper = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;

  > div:last-child {
    flex-grow: 1;
  }
`

const TabContainer = styled.div`
  height: 100%;
  width: 100%;
`

const MetadataWrapper = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;

  > div:first-child {
    overflow-y: auto;
  }
`

const BookComponentTabs = props => {
  const {
    book,
    bookComponent,
    bookComponentMetadata,
    handleSaveMetadata,
    isSaving,
    organizationId,
    searchGranthub,
    tabsRightComponent,
    collectionOptions,
  } = props

  const metadataFormRef = useRef(null)

  const triggerMetadataSubmit = () => {
    metadataFormRef.current.handleSubmit()
  }

  const isOldVersion =
    bookComponent.teams.length === 0 &&
    bookComponent.publishedVersions.findIndex(
      x => x.bookComponentVersionId === bookComponent.bookComponentVersionId,
    ) > -1

  const { currentUser } = useContext(CurrentUserContext)

  const isOnlyPreviewerRole = isOnlyPreviewer({
    currentUser,
    organizationId,
    bookId: book.id,
    bookComponentId: bookComponent.id,
  })

  const hasOneModifierRoles = hasOneModifierRole({
    currentUser,
    organizationId,
    bookId: book.id,
    bookComponentId: bookComponent.id,
  })

  const isMultiChapterBook = book?.settings.chapterIndependently

  const previewTab = {
    label: 'Preview',
    key: '#preview',
    content: (
      <TabContainer>
        <Preview
          book={book}
          canPublish={book.settings.approvalOrgAdminEditor}
          values={bookComponent}
        />
      </TabContainer>
    ),
  }

  const filesTab = {
    label: 'Files',
    key: '#files',
    content: (
      <TabContainer>
        <PermissionsGate
          scopes={[
            isMultiChapterBook
              ? 'view-book-component-file-tab'
              : 'view-book-file-tab',
          ]}
          showPermissionInfo
        >
          <Files
            canUpload={
              book.workflow !== 'pdf'
                ? hasOneModifierRoles
                : hasOneModifierRoles || currentUser.auth.isPDF2XMLVendor
            }
            values={{
              workflow: book.workflow,
              chapterIndependently: book.settings.chapterIndependently,
              bookStatus: book.status,
              ...bookComponent,
            }}
          />
        </PermissionsGate>
      </TabContainer>
    ),
  }

  const canViewFilesTab = PermissionsGate({
    scopes: [
      isMultiChapterBook
        ? 'view-book-component-file-tab'
        : 'view-book-file-tab',
    ],
  })

  const errorsTab = {
    label: 'Errors',
    key: '#errors',
    content: (
      <TabContainer>
        <PermissionsGate
          scopes={['view-book-component-errors-tab']}
          showPermissionInfo
        >
          <Errors book={book} values={bookComponent} />
        </PermissionsGate>
      </TabContainer>
    ),
  }

  const canViewErrorsTab = PermissionsGate({
    scopes: ['view-book-component-errors-tab'],
  })

  const openIssues = bookComponent.issues.filter(
    issues => issues.status === 'open',
  ).length

  const totalIssues = bookComponent.issues.length

  const closedIssues = bookComponent.issues.filter(
    issues => issues.status === 'closed',
  ).length

  const vendorIssuesTab = {
    label: (
      <>
        {openIssues > 0 && (
          <OpenIssuesIcon denominator={totalIssues} numerator={openIssues} />
        )}
        Vendor Issues
      </>
    ),
    key: '#vendorissues',
    content: (
      <TabContainer>
        <PermissionsGate scopes={['view-vendor-tab']} showPermissionInfo>
          <IssuesTracker
            bookComponentId={bookComponent?.id}
            closedIssues={closedIssues}
            openIssues={openIssues}
            organizationId={organizationId}
          />
        </PermissionsGate>
      </TabContainer>
    ),
  }

  const canViewVendorTab = PermissionsGate({ scopes: ['view-vendor-tab'] })

  const canViewTeamTab = PermissionsGate({
    scopes: ['view-book-component-team-tab'],
  })

  const manageTeamTab = {
    label: 'Team',
    key: '#teams',
    content: (
      <PermissionsGate
        scopes={['view-book-component-team-tab']}
        showPermissionInfo
      >
        <ManageTeams
          book={book}
          organizationId={organizationId}
          values={bookComponent}
        />
      </PermissionsGate>
    ),
  }

  const canViewMetadataTab = PermissionsGate({
    scopes: [
      isMultiChapterBook
        ? 'view-book-component-metadata-tab'
        : 'view-book-metadata',
    ],
  })

  const canViewBookSettingsTab = PermissionsGate({
    scopes: [
      isMultiChapterBook
        ? 'view-book-component-settings-tab'
        : 'view-book-settings',
    ],
  })

  const bookSettingsTab = {
    label: 'Settings',
    key: '#settings',
    content: (
      <BookSettingsTab book={book} collectionOptions={collectionOptions} />
    ),
  }

  const bookMetadataTab = {
    label: 'Metadata',
    key: '#metadata',
    content: <BookMetadataTab book={book} />,
  }

  const bookTeamsTab = {
    label: 'Team',
    key: '#teams',
    content: <BookTeamsTab book={book} />,
  }

  const componentMetadataTab = {
    label: 'Metadata',
    key: '#metadata',
    content: (
      <TabContainer>
        <PermissionsGate
          scopes={[
            isMultiChapterBook
              ? 'view-book-component-metadata-tab'
              : 'view-book-metadata',
          ]}
          showPermissionInfo
        >
          <MetadataWrapper>
            <div>
              <PermissionsGate
                errorProps={{ readonly: true }}
                scopes={[
                  isMultiChapterBook
                    ? 'edit-book-component-metadata'
                    : 'edit-book-metadata',
                ]}
              >
                <Metadata
                  initialFormValues={bookComponentMetadata}
                  innerRef={metadataFormRef}
                  isSaving={isSaving}
                  onSubmit={handleSaveMetadata}
                  searchGranthub={searchGranthub}
                />
              </PermissionsGate>
            </div>

            <ActionBar
              leftComponent={
                <PermissionsGate scopes={['edit-book-component-metadata']}>
                  <Button
                    disabled={isSaving}
                    loading={isSaving}
                    onClick={triggerMetadataSubmit}
                    status="primary"
                  >
                    Save
                  </Button>
                </PermissionsGate>
              }
            />
          </MetadataWrapper>
        </PermissionsGate>
      </TabContainer>
    ),
  }

  let sections = null

  switch (book.workflow) {
    case 'word':
      if (isOldVersion) {
        sections = isMultiChapterBook
          ? [
              previewTab,
              canViewFilesTab && filesTab,
              canViewMetadataTab && componentMetadataTab,
              canViewErrorsTab && errorsTab,
            ]
          : [
              previewTab,
              canViewFilesTab && filesTab,
              canViewErrorsTab && errorsTab,
            ]
      } else {
        sections = isMultiChapterBook
          ? [
              previewTab,
              canViewTeamTab && manageTeamTab,
              canViewFilesTab && filesTab,
              canViewMetadataTab && componentMetadataTab,
              canViewErrorsTab && errorsTab,
            ]
          : [
              previewTab,
              canViewFilesTab && filesTab,
              canViewErrorsTab && errorsTab,
            ]
      }

      break
    case 'xml':
      sections = isMultiChapterBook
        ? [
            previewTab,
            canViewTeamTab && manageTeamTab,
            canViewFilesTab && filesTab,
            canViewMetadataTab && componentMetadataTab,
            canViewErrorsTab && errorsTab,
          ]
        : [
            previewTab,
            canViewFilesTab && filesTab,
            canViewErrorsTab && errorsTab,
            canViewMetadataTab && bookMetadataTab,
            canViewBookSettingsTab && bookSettingsTab,
            canViewTeamTab && bookTeamsTab,
          ]

      break
    case 'pdf':
      sections = isMultiChapterBook
        ? [
            previewTab,
            canViewTeamTab && manageTeamTab,
            canViewFilesTab && filesTab,
            canViewMetadataTab && componentMetadataTab,
            canViewErrorsTab && errorsTab,
            canViewVendorTab && vendorIssuesTab,
          ]
        : [
            previewTab,
            canViewFilesTab && filesTab,
            canViewErrorsTab && errorsTab,
            canViewVendorTab && vendorIssuesTab,
            canViewMetadataTab && bookMetadataTab,
            canViewBookSettingsTab && bookSettingsTab,
            canViewTeamTab && bookTeamsTab,
          ]

      break
    default:
      sections = [previewTab]
  }

  /* Handle saving last tab in localstorage */
  const savedTab = localStorage.getItem(`bookComponentTabKey`)

  const activeKey =
    sections.findIndex(x => x?.key === savedTab) > -1 ? savedTab : '#preview'

  const handleChangeTab = key =>
    localStorage.setItem(`bookComponentTabKey`, key)

  return (
    <Wrapper>
      <PermissionsGate scopes={['view-book-component']}>
        <Tabs
          activeKey={activeKey}
          book={book}
          onChangeTab={handleChangeTab}
          rightComponent={tabsRightComponent}
          tabItems={isOnlyPreviewerRole ? [previewTab] : sections}
        />
      </PermissionsGate>
    </Wrapper>
  )
}

export default BookComponentTabs
