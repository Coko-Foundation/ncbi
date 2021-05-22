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
import { canUploadFilesTab } from '../../../common/userRights'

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

  const canUpload = canUploadFilesTab({
    currentUser,
    organizationid,
    bookId: book.id,
    bookComponentId: bookComponent.id,
  })

  const sectionsPdf = [
    {
      label: 'Preview',
      key: '#preview',
      content: (
        <TabContainer>
          <Preview book={book} values={bookComponent} />
        </TabContainer>
      ),
    },

    {
      label: 'Files',
      key: '#files',
      content: (
        <TabContainer>
          <Files
            canUpload={canUpload}
            values={{
              workflow: 'pdf',
              chapterIndividually: book.settings.chapterIndividually,
              ...bookComponent,
            }}
          />
        </TabContainer>
      ),
    },

    {
      label: 'Errors',
      key: '#errors',
      content: (
        <TabContainer>
          <Errors book={book} values={bookComponent} />
        </TabContainer>
      ),
    },
    {
      label: 'Vendor Issues',
      key: '#vendorissues',
      content: (
        <TabContainer>
          <IssuesTracker book={book} bookComponentId={bookComponent?.id} />
        </TabContainer>
      ),
    },
  ]

  const sectionsXml = [
    {
      label: 'Preview',
      key: '#preview',
      content: (
        <TabContainer>
          <Preview book={book} values={bookComponent} />
        </TabContainer>
      ),
    },

    {
      label: 'Files',
      key: '#files',
      content: (
        <TabContainer>
          <Files
            canUpload={canUpload}
            values={{
              workflow: 'xml',
              chapterIndividually: book.settings.chapterIndividually,
              ...bookComponent,
            }}
          />
        </TabContainer>
      ),
    },

    {
      label: 'Errors',
      key: '#errors',
      content: (
        <TabContainer>
          <Errors book={book} values={bookComponent} />
        </TabContainer>
      ),
    },
  ]

  const sectionsWordOldVersion = [
    {
      label: 'Preview',
      key: '#preview',
      content: (
        <TabContainer>
          <Preview book={book} values={bookComponent} />
        </TabContainer>
      ),
    },
    {
      label: 'Files',
      key: '#files',
      content: (
        <TabContainer>
          <Files
            canUpload={canUpload}
            values={{
              workflow: book.workflow,
              chapterIndividually: book.settings.chapterIndividually,
              ...bookComponent,
            }}
          />
        </TabContainer>
      ),
    },
    {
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
    },
    {
      label: 'Errors',
      key: '#errors',
      content: (
        <TabContainer>
          <Errors book={book} values={bookComponent} />
        </TabContainer>
      ),
    },
  ]

  const sectionsWord = [
    {
      label: 'Preview',
      key: '#preview',
      content: (
        <TabContainer>
          <Preview book={book} values={bookComponent} />
        </TabContainer>
      ),
    },
    {
      label: 'Manage Team',
      key: '#teams',
      content: (
        <ManageTeams
          book={book}
          organizationid={organizationid}
          values={bookComponent}
        />
      ),
    },
    {
      label: 'Files',
      key: '#files',
      content: (
        <TabContainer>
          <Files
            canUpload={canUpload}
            values={{
              workflow: book.workflow,
              chapterIndividually: book.settings.chapterIndividually,
              ...bookComponent,
            }}
          />
        </TabContainer>
      ),
    },
    {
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
    },
    {
      label: 'Errors',
      key: '#errors',
      content: (
        <TabContainer>
          <Errors book={book} values={bookComponent} />
        </TabContainer>
      ),
    },
  ]

  let sections = null

  switch (book.workflow) {
    case 'word':
      sections = isOldVersion ? sectionsWordOldVersion : sectionsWord
      break
    case 'xml':
      sections = sectionsXml
      break
    case 'pdf':
      sections = sectionsPdf
      break
    default:
      sections = sectionsXml
  }

  const locationHash =
    isOldVersion && location.hash === '#teams' ? '#preview' : location.hash

  return (
    <Wrapper>
      <Tabs
        activeKey={locationHash === '' ? '#preview' : locationHash}
        book={book}
        rightComponent={tabsRightComponent}
        tabItems={sections}
      />
    </Wrapper>
  )
}

export default BookComponentTabs
