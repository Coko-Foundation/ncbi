/* eslint-disable no-param-reassign */
/* eslint-disable camelcase */
/* eslint-disable react/prop-types */
import React, { useState, useRef } from 'react'
import { useMutation } from '@apollo/client'
import { getOperationName } from '@apollo/client/utilities'
import styled from 'styled-components'
import { Action as ActionButton } from '@pubsweet/ui'
import { th, darken } from '@pubsweet/ui-toolkit'
import { omit, pick, cloneDeep } from 'lodash'
import {
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
  DragAndDrop,
  Button,
  Notification,
  FixedLoader,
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

  if (!book.metadata.author) bookDataTemp.metadata.author = []
  if (!book.metadata.editor) bookDataTemp.metadata.editor = []

  const [bookData, setBookData] = useState(bookDataTemp)

  const handleClose = () => {
    setIsOpen(false)
  }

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

      <Modal fullSize isOpen={modalIsOpen} onClose={handleClose}>
        <ModalHeader hideModal={handleClose}>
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
            disabled={loading}
            onClick={async () => {
              const formdt = await modalRef.current.triggerSave()
              if (!formdt) return

              const submitData = pick(bookData, [
                'title',
                'fileCover',
                'fileAbstract',
                'subTitle',
                'altTitle',
                'edition',
                'abstract',
                'abstractTitle',
                'metadata',
                'domain',
              ])

              submitData.metadata.editor = bookData.metadata.editor.map(item =>
                omit(item, ['id']),
              )

              submitData.metadata.author = bookData.metadata.author.map(item =>
                omit(item, ['id']),
              )

              submitData.metadata = omit(submitData.metadata, [
                'custom',
                'pubDate.type',
              ])

              if (submitData) {
                await updateBookMetadata({
                  refetchQueries: [getOperationName(query.GET_BOOK_USERS)],
                  variables: { id: book.id, input: submitData },
                })
                  .then(() => {
                    setIsOpen(false)

                    Notification({
                      type: 'success',
                      message: 'Metadata were updated successfully',
                    })
                  })
                  .catch(res => {
                    Notification({
                      type: 'danger',
                      message: 'Metadata could not be saved',
                    })

                    console.error(res)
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
      {!modalIsOpen && loading && <FixedLoader title="Saving metadata..." />}
    </Root>
  )
}
