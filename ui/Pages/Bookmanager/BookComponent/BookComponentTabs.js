/* eslint-disable no-restricted-globals */
/* eslint-disable prefer-destructuring */
/* eslint-disable sort-keys */
/* eslint-disable react/prop-types */
import React, { useContext } from 'react'
import styled from 'styled-components'
import 'react-datepicker/dist/react-datepicker.css'
import { Tabs } from '../../../components'
import { Files, Preview, ManageTeams, Errors, BookComponentMetadata } from '.'
import IssuesTracker from './IssueTracker/IssueTracker'
import CurrentUserContext from '../../../../app/userContext'
import { isOnlyPreviewer, hasOneModifierRole } from '../../../common/userRights'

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

const BookComponentTabs = ({
  book,
  bookComponent,
  organizationid,
  tabsRightComponent,
}) => {
  const isOldVersion =
    bookComponent.teams.length === 0 &&
    bookComponent.publishedVersions.findIndex(
      x => x.bookComponentVersionId === bookComponent.bookComponentVersionId,
    ) > -1

  const { currentUser } = useContext(CurrentUserContext)
  // Both workflows allow file uploads in the UI, however in the PDF workflow only System admins and the PDF2XML vendor have permission to do this.
  const allowPdfXmlVendor = currentUser.auth.isPDF2XMLVendor

  const isOnlyPreviewerRole = isOnlyPreviewer({
    currentUser,
    organizationid,
    bookId: book.id,
    bookComponentId: bookComponent.id,
  })

  const hasOneModifierRoles = hasOneModifierRole({
    currentUser,
    organizationid,
    bookId: book.id,
    bookComponentId: bookComponent.id,
  })

  const previewTab = {
    label: 'Preview',
    key: '#preview',
    content: (
      <TabContainer>
        <Preview book={book} values={bookComponent} />
      </TabContainer>
    ),
  }

  const filesTab = {
    label: 'Files',
    key: '#files',
    content: (
      <TabContainer>
        <Files
          allowPdfXmlVendor={
            book.workflow === 'pdf'
              ? allowPdfXmlVendor || currentUser.auth.isSysAdmin
              : hasOneModifierRoles
          }
          canUpload={
            book.workflow !== 'pdf'
              ? hasOneModifierRoles
              : hasOneModifierRoles ||
                allowPdfXmlVendor ||
                currentUser.auth.isSysAdmin
          }
          values={{
            workflow: book.workflow,
            chapterIndependently: book.settings.chapterIndependently,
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

  const vendorIssuesTab = {
    label: 'Vendor Issues',
    key: '#vendorissues',
    content: (
      <TabContainer>
        <IssuesTracker book={book} bookComponentId={bookComponent?.id} />
      </TabContainer>
    ),
  }

  const manageTeamTab = {
    label: 'Manage Team',
    key: '#teams',
    content: (
      <ManageTeams
        book={book}
        organizationid={organizationid}
        values={bookComponent}
      />
    ),
  }

  const metadataTab = {
    label: 'Metadata',
    key: '#metadata',
    content: (
      <TabContainer>
        <BookComponentMetadata
          dateformat={book?.settings?.formatChapterDate}
          values={bookComponent}
        />
      </TabContainer>
    ),
  }

  let sections = null

  switch (book.workflow) {
    case 'word':
      sections = isOldVersion
        ? [previewTab, filesTab, metadataTab, errorsTab]
        : [previewTab, manageTeamTab, filesTab, metadataTab, errorsTab]

      break
    case 'xml':
      sections = book.settings.chapterIndependently
        ? [previewTab, manageTeamTab, filesTab, metadataTab, errorsTab]
        : [previewTab, filesTab, errorsTab]

      break
    case 'pdf':
      sections = book.settings.chapterIndependently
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

  const locationHash =
    isOldVersion && location.hash === '#teams' ? '#preview' : location.hash

  const canViewTabs =
    isOnlyPreviewerRole || hasOneModifierRoles || allowPdfXmlVendor

  return (
    <Wrapper>
      {canViewTabs ? (
        <Tabs
          activeKey={locationHash === '' ? '#preview' : locationHash}
          book={book}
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
