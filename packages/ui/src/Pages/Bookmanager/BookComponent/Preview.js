/* eslint-disable no-restricted-globals */
/* eslint-disable no-param-reassign */
/* eslint-disable no-shadow */
/* eslint-disable react/prop-types */
/* eslint-disable no-unused-vars */
import React, { useEffect, useState } from 'react'
import { useMutation } from '@apollo/react-hooks'
import styled from 'styled-components'
import { Button as uiButton, IconButton as uiIconButton } from '@pubsweet/ui'
import query from '../graphql'
import { ActionBar } from '../../../components'
import { ConfirmPublishing, FeedBack } from './'

const Button = styled(uiButton)`
  background: grey;
  &:hover {
    background: grey;
  }
  &:focus {
    background: grey;
  }
`
const IconButton = styled(uiIconButton)`
  svg {
    max-width: 20px;
    min-width: 15px;
  }
`

const Preview = ({ book, values }) => {
  location.hash = 'preview'
  const [readyToPublishComponents, { error }] = useMutation(
    query.BOOK_COMPONENT_READY_TO_PUBLISH,
  )
  const [previewLink, setLink] = useState(null)

  useEffect(() => {
    if (values?.fileVersions.length > 0) {
      const title = values.fileVersions[0].sourceFile?.name.split('.')[0] || ''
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
        'https://preview.ncbi.nlm.nih.gov/books/prevqa/n/bacvir4ed/ch01',
        'https://preview.ncbi.nlm.nih.gov/books/prevqa/n/bacvir4ed/ch02',
        'https://preview.ncbi.nlm.nih.gov/books/prevqa/n/bacvir4ed/ch03',
        'https://preview.ncbi.nlm.nih.gov/books/prevqa/n/bacvir4ed/ch04',
        'https://preview.ncbi.nlm.nih.gov/books/prevqa/n/bacvir4ed/ch05',
        'https://preview.ncbi.nlm.nih.gov/books/prevqa/n/bacvir4ed/ch06',
        'https://preview.ncbi.nlm.nih.gov/books/prevqa/n/bacvir4ed/ch07',
        'https://preview.ncbi.nlm.nih.gov/books/prevqa/n/bacvir4ed/ch08',
        'https://preview.ncbi.nlm.nih.gov/books/prevqa/n/bacvir4ed/ch09',
        'https://preview.ncbi.nlm.nih.gov/books/prevqa/n/bacvir4ed/ch10',
        'https://preview.ncbi.nlm.nih.gov/books/prevqa/n/bacvir4ed/ch11',
        'https://preview.ncbi.nlm.nih.gov/books/prevqa/n/bacvir4ed/ch12',
        'https://preview.ncbi.nlm.nih.gov/books/prevqa/n/bacvir4ed/ch13',
        'https://preview.ncbi.nlm.nih.gov/books/prevqa/n/bacvir4ed/preface',
        'https://preview.ncbi.nlm.nih.gov/books/prevqa/n/bacvir4ed/glossary',
      ]

      previewLinks.forEach(item => {
        if (item.toLowerCase().indexOf(title.toLowerCase()) !== -1) {
          setLink(item)
        }
      })
    }
  }, [values?.fileVersions])

  if (!previewLink) return null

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
            book={book}
            bookComponents={values ? [values] : []}
            data-test-id="save-book-component-metadata"
            disabled={!(values?.status === 'pre-published')}
            primary
          />,

          <Button
            data-test-id="save-book-component-metadata"
            disabled={values?.status === 'published'}
            onClick={() => {
              readyToPublishComponents({
                update: (store, { data: { readyToPublishComponents } }) => {
                  const data = store.readQuery({
                    query: query.GET_BOOK_COMPONENT,
                    variables: { id: values.bookComponentVersionId },
                  })
                  const updatedData = Object.assign(
                    {},
                    data.getBookComponent,
                    readyToPublishComponents[0],
                  )

                  // Write our data back to the cache.
                  store.writeQuery({
                    data: { getBookComponent: updatedData },
                    query: query.GET_BOOK_COMPONENT,
                    variables: { id: values.id },
                  })
                },
                variables: {
                  bookComponents: [
                    {
                      id: values.id,
                      status: 'pre-published',
                    },
                  ],
                },
              })
            }}
            primary
            size="small"
          >
            Ready to publish
          </Button>,

          <FeedBack
            book={book}
            bookComponents={values ? [values] : []}
            data-test-id="book-component-feedback"
            primary
          />,
        ]}
        position="fixed"
        pushRightAfter={3}
      />
    </>
  )
}
export default Preview
