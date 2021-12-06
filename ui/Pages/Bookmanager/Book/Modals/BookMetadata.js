/* eslint-disable react/prop-types */
import React, { useState, useRef } from 'react'
import { useMutation } from '@apollo/client'
import styled from 'styled-components'
import { omit, pick, cloneDeep } from 'lodash'

import { th, darken } from '@pubsweet/ui-toolkit'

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

export default ({ book }) => {
  const [modalIsOpen, setIsOpen] = useState(false)
  const modalRef = useRef(null)
  const [updateBookMetadata, { loading }] = useMutation(query.UPDATE_BOOK, {})
  const bookDataTemp = cloneDeep(book)

  if (!book.metadata.author) bookDataTemp.metadata.author = []
  if (!book.metadata.editor) bookDataTemp.metadata.editor = []

  const [bookData, setBookData] = useState(bookDataTemp)

  const hasEmptyProperties = obj => {
    let isEmpty = true

    Object.keys(obj).forEach(key => {
      if (obj[key] !== '') isEmpty = isEmpty && false
    })

    return isEmpty
  }

  const toggleModal = () => setIsOpen(!modalIsOpen)

  const handleSave = async () => {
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

    const finalAuth = []

    submitData.metadata.author.forEach(el => {
      if (!hasEmptyProperties(el)) {
        finalAuth.push(el)
      }
    })

    submitData.metadata.author = finalAuth

    const finalEditors = []

    submitData.metadata.editor.forEach(el => {
      if (!hasEmptyProperties(el)) {
        finalEditors.push(el)
      }
    })

    submitData.metadata.editor = finalEditors

    submitData.metadata = omit(submitData.metadata, ['custom', 'pubDate.type'])

    if (submitData) {
      await updateBookMetadata({
        refetchQueries: [
          {
            query: query.GET_BOOK_USERS,
            variables: {
              id: book.id,
            },
          },
        ],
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
          console.error(res)

          Notification({
            type: 'danger',
            message: 'Metadata could not be saved',
          })
        })
        .finally(() => {})

      Object.assign(bookData.settings || {}, bookData.settings)
    }
  }

  return (
    <>
      <Button
        data-test-id="bookMetadata"
        onClick={toggleModal}
        outlined
        status="primary"
      >
        Metadata
      </Button>

      <Modal fullSize isOpen={modalIsOpen} onClose={toggleModal}>
        <ModalHeader hideModal={toggleModal}>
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
            onClick={handleSave}
            status="primary"
          >
            {loading ? 'Saving...' : 'Save'}
          </Button>

          <Button
            data-test-id="cancel-book-metadata"
            onClick={toggleModal}
            outlined
            status="primary"
          >
            {loading ? 'Close' : 'Cancel'}
          </Button>
        </ModalFooter>
      </Modal>
      {!modalIsOpen && loading && <FixedLoader title="Saving metadata..." />}
    </>
  )
}
