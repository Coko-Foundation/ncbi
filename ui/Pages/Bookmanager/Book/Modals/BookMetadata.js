/* eslint-disable no-unused-expressions */
/* eslint-disable no-console */
/* eslint-disable no-param-reassign */
/* eslint-disable camelcase */
/* eslint-disable react/prop-types */
import React, { useState, useRef } from 'react'
import { useMutation } from '@apollo/client'
import styled from 'styled-components'
import { Action as ActionButton } from '@pubsweet/ui'
import { th, darken } from '@pubsweet/ui-toolkit'
import { omit, cloneDeep } from 'lodash'
import {
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
  DragAndDrop,
  Button,
  Notification,
} from '../../../../components'
import { BookMetadataTabs } from '../Tabs'

import query from '../../graphql'

const BookTitle = styled.span`
  color: ${darken('colorPrimary', 0.5)};
  font-family: ${th('fontInterface')};
`

const Root = styled.div`
  font-family: ${th('fontInterface')};
  width: 100%;
`

export default ({ book }) => {
  const [modalIsOpen, setIsOpen] = useState(false)
  const modalRef = useRef(null)
  const [updateBookMetadata, { loading }] = useMutation(query.UPDATE_BOOK, {})
  const bookDataTemp = cloneDeep(book)
  !book.metadata.author ? (bookDataTemp.metadata.author = []) : null
  !book.metadata.editor ? (bookDataTemp.metadata.editor = []) : null

  const [bookData, setBookData] = useState(bookDataTemp)

  return (
    <Root>
      <ActionButton
        data-test-id="bookMetadata"
        onClick={e => {
          setIsOpen(true)
        }}
        outline
      >
        Metadata
      </ActionButton>

      <Modal fullSize isOpen={modalIsOpen}>
        <ModalHeader hideModal={() => setIsOpen(false)}>
          Metadata: <BookTitle>{book.title}</BookTitle>
        </ModalHeader>

        <ModalBody noPadding>
          <DragAndDrop>
            <BookMetadataTabs
              book={bookData}
              formikFormRef={modalRef}
              setBookData={setBookData}
            />
          </DragAndDrop>
        </ModalBody>

        <ModalFooter>
          <Button
            data-test-id="save-book-metadata"
            onClick={async () => {
              const formdt = await modalRef.current.triggerSave()
              if (!formdt) return

              const submitData = omit(bookData, [
                'id',
                'settings',
                'organisation',
                'bookComponents',
                'parts',
                'divisions',
                'teams',
                'workflow',
                'alias',
                'bookSubmitId',
              ])

              submitData.metadata.editor = bookData.metadata.editor.map(item =>
                omit(item, ['id']),
              )

              submitData.metadata.author = bookData.metadata.author.map(item =>
                omit(item, ['id']),
              )

              submitData.metadata = omit(submitData.metadata, ['custom'])

              if (submitData) {
                await updateBookMetadata({
                  update: (store, { data: { updateBook } }) => {
                    const data = store.readQuery({
                      query: query.GET_BOOK_USERS,
                      variables: {
                        id: updateBook.id,
                        input: {
                          skip: 0,
                          sort: { direction: 'asc', field: ['username'] },
                          take: 10,
                        },
                      },
                    })

                    const updatedDAta = { getBook: {} }
                    updatedDAta.getBook = { ...data.getBook, ...updateBook }

                    // Write our data back to the cache.
                    store.writeQuery({
                      data: updatedDAta,
                      query: query.GET_BOOK_USERS,
                      variables: {
                        id: book.id,
                        input: {
                          skip: 0,
                          sort: { direction: 'asc', field: ['username'] },
                          take: 10,
                        },
                      },
                    })

                    console.log(updatedDAta)
                  },

                  // refetchQueries: [getOperationName(query.GET_BOOK_USERS)],
                  variables: { id: book.id, input: submitData },
                })
                  .then(() => {
                    setIsOpen(false)

                    Notification({
                      type: 'success',
                      message: 'Metadata were updated successfully',
                    })
                  })
                  .catch(() => {
                    Notification({
                      type: 'danger',
                      message: 'Metadata could not be saved',
                    })
                  })
                  .finally(() => {})

                Object.assign(bookData.settings || {}, bookData.settings)
              }
            }}
            status="primary"
          >
            {loading ? 'Saving...' : 'Save'}
          </Button>

          <Button
            data-test-id="cancel-book-metadata"
            onClick={() => setIsOpen(false)}
            outlined
            status="primary"
          >
            {loading ? 'Close' : 'Cancel'}
          </Button>
        </ModalFooter>
      </Modal>
    </Root>
  )
}
