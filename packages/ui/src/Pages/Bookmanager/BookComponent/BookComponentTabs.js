/* eslint-disable sort-keys */
/* eslint-disable react/prop-types */
import React from 'react'
import styled from 'styled-components'
import 'react-datepicker/dist/react-datepicker.css'
import { Tabs } from '@pubsweet/ui'
import { BookComponentMetadata, Files, ManageTeams } from './index'

const TabContainer = styled.div`
  width: 100%;
`

const BookComponentTabs = ({ values, book }) => {
  const bookId = book.id

  const title = values.files[0].sourceFile.split('.')[0]

  const previewLinks = [
    'https://preview.ncbi.nlm.nih.gov/books/prevqa/n/gtrbook/ack',
    'https://preview.ncbi.nlm.nih.gov/books/prevqa/n/gtrbook/atomoxetine',
    'https://preview.ncbi.nlm.nih.gov/books/prevqa/n/gtrbook/clobazam',
    'https://preview.ncbi.nlm.nih.gov/books/prevqa/n/gtrbook/deutetrabenazine',
    'https://preview.ncbi.nlm.nih.gov/books/prevqa/n/gtrbook/esomeprazole',
    'https://preview.ncbi.nlm.nih.gov/books/prevqa/n/gtrbook/flibanserin',
    'https://preview.ncbi.nlm.nih.gov/books/prevqa/n/gtrbook/introduction',
    'https://preview.ncbi.nlm.nih.gov/books/prevqa/n/gtrbook/lesinurad',
    'https://preview.ncbi.nlm.nih.gov/books/prevqa/n/gtrbook/mgs_policy',
    'https://preview.ncbi.nlm.nih.gov/books/prevqa/n/gtrbook/piroxicam',
    'https://preview.ncbi.nlm.nih.gov/books/prevqa/n/gtrbook/reviewers',
    'https://preview.ncbi.nlm.nih.gov/books/prevqa/n/gtrbook/tamoxifen',
    'https://preview.ncbi.nlm.nih.gov/books/prevqa/n/gtrbook/venlafaxine',
    'https://preview.ncbi.nlm.nih.gov/books/prevqa/n/gtrbook/voriconazole',
    'https://preview.ncbi.nlm.nih.gov/books/prevqa/n/gtrbook/abacavir',
  ]

  let previewLink = previewLinks.find(item => {
    if (item.toLowerCase().indexOf(title.toLowerCase()) !== -1) {
      return item
    }
  })

  // eslint-disable-next-line no-unused-expressions
  !previewLink ? (previewLink = previewLinks[0]) : null

  const sections = [
    {
      key: 'Preview',
      content: (
        <TabContainer>
          <iframe height="700" src={previewLink} title="prev" width="100%" />,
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
          <Files bookId={book && book.id} values={values} />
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
