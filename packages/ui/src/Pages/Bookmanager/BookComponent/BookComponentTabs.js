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

const BookComponentTabs = ({ values, book }) => {
  const bookId = book.id

  const sections = [
    {
      key: 'Preview',
      content: (
        <TabContainer>
          <Preview book={book} values={values} />
        </TabContainer>
      ),
    },
    {
      key: 'Manage Team',
      content: <ManageTeams book={book} values={values} />,
    },
    {
      key: 'Files',
      content: (
        <TabContainer>
          <Files values={values} bookId={bookId} />
        </TabContainer>
      ),
    },
    {
      key: 'Metadata',
      content: (
        <TabContainer>
          <BookComponentMetadata values={values} />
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
      <Tabs activeKey="Manage Team" sections={sections} values={values} />
    </TabContainer>
  )
}

export default BookComponentTabs
