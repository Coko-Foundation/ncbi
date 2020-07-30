/* eslint-disable prefer-destructuring */
/* eslint-disable sort-keys */
/* eslint-disable react/prop-types */
import React from 'react'
import styled from 'styled-components'
import 'react-datepicker/dist/react-datepicker.css'
import { Tabs } from '@pubsweet/ui'
import { BookComponentMetadata, Files, Preview, ManageTeams } from './index'

const TabContainer = styled.div`
  width: 100%;
`

const BookComponentTabs = ({ book, bookComponent }) => {
  const sections = [
    {
      key: 'Preview',
      content: (
        <TabContainer>
          <Preview book={book} values={bookComponent} />
        </TabContainer>
      ),
    },
    {
      key: 'Manage Team',
      content: <ManageTeams book={book} values={bookComponent} />,
    },
    {
      key: 'Files',
      content: (
        <TabContainer>
          <Files values={bookComponent} />
        </TabContainer>
      ),
    },
    {
      key: 'Metadata',
      content: (
        <TabContainer>
          <BookComponentMetadata values={bookComponent} />
        </TabContainer>
      ),
    },
    {
      key: 'Errors',
      content: <TabContainer>Errors</TabContainer>,
    },
  ]

  return (
    <TabContainer>
      <Tabs
        activeKey="Preview"
        book={book}
        sections={sections}
        values={bookComponent}
      />
    </TabContainer>
  )
}

export default BookComponentTabs
