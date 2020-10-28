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
      setLink(values.fileVersions[0].metadata.url)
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
            disabled={
              values?.status === 'published' || values?.status === 'converting'
            }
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
            bookComponent={values}
            data-test-id="book-component-feedback"
            primary
          />,
        ]}
        position="fixed"
        pushRightAfter={2}
      />
    </>
  )
}
export default Preview
