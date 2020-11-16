/* eslint-disable no-restricted-globals */
/* eslint-disable prefer-destructuring */
/* eslint-disable sort-keys */
/* eslint-disable react/prop-types */
import React from 'react'
import styled from 'styled-components'
import 'react-datepicker/dist/react-datepicker.css'
import { Tabs } from '@pubsweet/ui'

import BookComponentMetadata from './Metadata'
import Files from './Files'
import Preview from './Preview'
import ManageTeams from './ManageTeams'
import Errors from './Errors'

const TabContainer = styled.div`
  width: 100%;
`

const BookComponentTabs = ({ book, bookComponent }) => {
  const sections = [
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
      content: <ManageTeams book={book} values={bookComponent} />,
    },
    {
      label: 'Files',
      key: '#files',
      content: (
        <TabContainer>
          <Files values={bookComponent} />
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

  return (
    <TabContainer>
      <Tabs
        activeKey={location.hash === '' ? '#preview' : location.hash}
        book={book}
        sections={sections}
        values={bookComponent}
      />
    </TabContainer>
  )
}

export default BookComponentTabs
