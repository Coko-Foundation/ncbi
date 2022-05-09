/* eslint-disable prefer-destructuring */
/* eslint-disable react/prop-types */

import React, { useContext, useRef } from 'react'
import styled from 'styled-components'
import 'react-datepicker/dist/react-datepicker.css'

import { Tabs, ActionBar, Button } from '../../../components'
import { Files, Preview, ManageTeams, Errors, Metadata } from '.'
import IssuesTracker from './IssueTracker/IssueTracker'
import CurrentUserContext from '../../../../app/userContext'
import {
  isOnlyPreviewer,
  canPublish,
  hasOneModifierRole,
} from '../../../common/userRights'
import { OpenIssuesIcon } from '../../../components/Icons'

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

  const canPublishBc =
    canPublish({
      currentUser,
      organizationId,
      bookId: book.id,
      bookComponentId: bookComponent.id,
    }) && book.settings.approvalOrgAdminEditor

  const previewTab = {
    label: 'Preview',
    key: '#preview',
    content: (
      <TabContainer>
        <Preview book={book} canPublish={canPublishBc} values={bookComponent} />
      </TabContainer>
    ),
  }

  const filesTab = {
    label: 'Files',
    key: '#files',
    content: (
      <TabContainer>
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
      </TabContainer>
    ),
  }

  const errorsTab = {
    label: 'Errors',
    key: '#errors',
    content: (
      <TabContainer>
        <Errors book={book} values={bookComponent} />
      </TabContainer>
    ),
  }

  const openIssues = book.bookComponents[0].issues.filter(
    issues => issues.status === 'open',
  ).length

  const totalIssues = book.bookComponents[0].issues.length

  const closedIssues = book.bookComponents[0].issues.filter(
    issues => issues.status === 'closed',
  ).length

  const vendorIssuesTab = {
    label: (
      <>
        {' '}
        <OpenIssuesIcon denominator={totalIssues} numerator={openIssues} />{' '}
        Vendor Issues{' '}
      </>
    ),
    key: '#vendorissues',
    content: (
      <TabContainer>
        <IssuesTracker
          book={book}
          bookComponent={bookComponent}
          bookComponentId={bookComponent?.id}
          closedIssues={closedIssues}
          openIssues={openIssues}
        />
      </TabContainer>
    ),
  }

  const manageTeamTab = {
    label: 'Manage Team',
    key: '#teams',
    content: (
      <ManageTeams
        book={book}
        organizationId={organizationId}
        values={bookComponent}
      />
    ),
  }

  const metadataTab = {
    label: 'Metadata',
    key: '#metadata',
    content: (
      <TabContainer>
        <MetadataWrapper>
          <div>
            <Metadata
              initialFormValues={bookComponentMetadata}
              innerRef={metadataFormRef}
              isSaving={isSaving}
              onSubmit={handleSaveMetadata}
              searchGranthub={searchGranthub}
            />
          </div>

          <ActionBar
            leftComponent={
              <Button
                disabled={isSaving}
                loading={isSaving}
                onClick={triggerMetadataSubmit}
                status="primary"
              >
                Save
              </Button>
            }
          />
        </MetadataWrapper>
      </TabContainer>
    ),
  }

  let sections = null

  const isMultiChapterBook = book?.settings.chapterIndependently

  switch (book.workflow) {
    case 'word':
      if (isOldVersion) {
        sections = isMultiChapterBook
          ? [previewTab, filesTab, metadataTab, errorsTab]
          : [previewTab, filesTab, errorsTab]
      } else {
        sections = isMultiChapterBook
          ? [previewTab, manageTeamTab, filesTab, metadataTab, errorsTab]
          : [previewTab, filesTab, errorsTab]
      }

      break
    case 'xml':
      sections = isMultiChapterBook
        ? [previewTab, manageTeamTab, filesTab, metadataTab, errorsTab]
        : [previewTab, filesTab, errorsTab]

      break
    case 'pdf':
      sections = isMultiChapterBook
        ? [
            previewTab,
            manageTeamTab,
            filesTab,
            metadataTab,
            errorsTab,
            vendorIssuesTab,
          ]
        : [previewTab, filesTab, errorsTab, vendorIssuesTab]

      break
    default:
      sections = [previewTab]
  }

  const canViewTabs =
    isOnlyPreviewerRole ||
    hasOneModifierRoles ||
    currentUser?.auth.isPDF2XMLVendor

  /* Handle saving last tab in localstorage */
  const savedTab = localStorage.getItem(`bookComponentTabKey`)

  const activeKey =
    savedTab ||
    (isOnlyPreviewerRole && previewTab.key) ||
    (sections.length && sections[0].key)

  const handleChangeTab = key =>
    localStorage.setItem(`bookComponentTabKey`, key)

  return (
    <Wrapper>
      {canViewTabs ? (
        <Tabs
          activeKey={activeKey}
          book={book}
          onChangeTab={handleChangeTab}
          rightComponent={tabsRightComponent}
          tabItems={isOnlyPreviewerRole ? [previewTab] : sections}
        />
      ) : (
        <center>
          <br />
          You are not assigned any role yet
        </center>
      )}
    </Wrapper>
  )
}

export default BookComponentTabs
