/* eslint-disable no-restricted-globals */
/* eslint-disable prefer-destructuring */
/* eslint-disable sort-keys */
/* eslint-disable react/prop-types */
import React from 'react'
import styled from 'styled-components'
import 'react-datepicker/dist/react-datepicker.css'
import { Tabs } from '../../../components'

import BookComponentMetadata from './Metadata'
import Files from './FilesTab'
import Preview from './Preview'
import ManageTeams from './ManageTeams'
import Errors from './Errors'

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

  let sections
  if (isOldVersion) {
    sections = [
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
            <Files values={{ workflow: book.workflow, ...bookComponent }} />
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
  } else
    sections = [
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
            <Files values={{ workflow: book.workflow, ...bookComponent }} />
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
