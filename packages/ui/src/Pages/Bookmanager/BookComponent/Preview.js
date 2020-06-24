/* eslint-disable react/prop-types */
/* eslint-disable no-unused-vars */
import React, { useState } from 'react'
import styled from 'styled-components'
import { Button as uiButton } from '@pubsweet/ui'
import { ActionBar } from '../../../components'
import { ConfirmPublishing } from './index'

const Button = styled(uiButton)`
  background: grey;
  &:hover {
    background: grey;
  }
  &:focus {
    background: grey;
  }
`

const Preview = ({ values, book }) => {
  const bookId = book.id
  const [loading, setLoading] = useState(true)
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

  const previewLink = previewLinks.find(item => {
    if (item.toLowerCase().indexOf(title.toLowerCase()) !== -1) {
      return item
    }
  })

  // eslint-disable-next-line no-unused-expressions
  //   !previewLink ? (previewLink = previewLinks[0]) : null

  return (
    <>
      <iframe
        frameBorder="0"
        height="700"
        marginHeight="0"
        marginWidth="0"
        // onLoad={setLoading(false)}
        src={previewLink}
        title="prev"
        width="100%"
      />
      <ActionBar
        items={[
          <ConfirmPublishing
            data-test-id="save-book-component-metadata"
            primary
            bookComponent={values}
          />,

          <Button data-test-id="save-book-component-metadata" primary>
            Ready to publish
          </Button>,
        ]}
        position="fixed"
      />
    </>
  )
}
export default Preview
