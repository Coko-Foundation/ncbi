/* eslint-disable no-param-reassign */
/* eslint-disable no-shadow */
/* eslint-disable react/prop-types */
/* eslint-disable no-unused-vars */
import React, { useEffect, useState } from 'react'
import { useMutation } from '@apollo/react-hooks'
import styled from 'styled-components'
import { cloneDeep } from 'lodash'
import { Button as uiButton } from '@pubsweet/ui'
import query from '../graphql'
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

const Preview = ({ values }) => {
  const [updateBookComponent, { error }] = useMutation(
    query.UPDATE_BOOK_COMPONENT,
  )
  const [previewLink, setLink] = useState(null)

  useEffect(() => {
    if (values?.fileVersions.length > 0) {
      const title = values.fileVersions[0].sourceFile.name.split('.')[0]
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
            bookComponents={values ? [values] : []}
            data-test-id="save-book-component-metadata"
            disabled={!(values?.status === 'pre-published')}
            primary
          />,

          <Button
            data-test-id="save-book-component-metadata"
            disabled={values?.status === 'published'}
            onClick={() => {
              updateBookComponent({
                update: (store, { data: { updateBookComponent } }) => {
                  const data = store.readQuery({
                    query: query.GET_BOOK_COMPONENT,
                    variables: { id: values.bookComponentVersionId },
                  })
                  const updatedData = Object.assign(
                    {},
                    data.getBookComponent,
                    updateBookComponent,
                  )

                  // Write our data back to the cache.
                  store.writeQuery({
                    data: { getBookComponent: updatedData },
                    query: query.GET_BOOK_COMPONENT,
                    variables: { id: values.id },
                  })

                  // update book users

                  // update Book Component
                  // const dataUpdate = store.readQuery({
                  //   query: query.GET_BOOK_USERS,
                  //   variables: {
                  //     id: values.bookId,
                  //     input: {
                  //       skip: 0,
                  //       sort: { direction: 'asc', field: ['username'] },
                  //       take: 10,
                  //     },
                  //   },
                  // })

                  // dataUpdate.getBook.divisions = dataUpdate.getBook.divisions.map(
                  //   div => {
                  //     div.bookComponents = div.bookComponents.map(bc => {
                  //       if (bc.id === updateBookComponent.id) {
                  //         bc = Object.assign(
                  //           {},
                  //           { ...bc },
                  //           {
                  //             status: updateBookComponent.status,
                  //           },
                  //         )
                  //       }
                  //       return bc
                  //     })
                  //     return div
                  //   },
                  // )

                  // const updatedBook = Object.assign({}, dataUpdate.getBook)
                  // store.writeQuery({
                  //   data: {
                  //     getBook: updatedBook,
                  //   },
                  //   query: query.GET_BOOK_USERS,
                  //   variables: {
                  //     id: values.bookId,
                  //     input: {
                  //       skip: 0,
                  //       sort: { direction: 'asc', field: ['username'] },
                  //       take: 10,
                  //     },
                  //   },
                  // })
                },
                variables: {
                  id: values.id,
                  input: { status: 'pre-published' },
                },
              })
            }}
            primary
          >
            Ready to publish
          </Button>,
        ]}
        position="fixed"
      />
    </>
  )
}
export default Preview
