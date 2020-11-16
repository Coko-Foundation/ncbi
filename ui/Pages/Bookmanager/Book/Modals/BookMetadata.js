/* eslint-disable camelcase */
/* eslint-disable no-debugger */
/* eslint-disable prettier/prettier */
/* eslint-disable react/prop-types */
import React, { useState, useRef } from 'react'
import { useMutation } from '@apollo/react-hooks'
import styled from 'styled-components'
import { Button } from '@pubsweet/ui'
import { th, darken } from '@pubsweet/ui-toolkit'
import { omit } from 'lodash'
import {
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
  DragAndDrop,
  ActionButton,
} from '../../../../components'
import { FormBookMetadata } from '../Form'

import query from '../../graphql'

const BookTitle = styled.span`
  color: ${darken('colorPrimary', 0.5)};
  font-family: ${th('fontInterface')};
`
const Root = styled.div`
  display: flex;
  font-family: ${th('fontInterface')};
  height: 100%;
`

export default ({ book }) => {
  const [modalIsOpen, setIsOpen] = useState(false)
  const modalRef = useRef(null)
  const [updateBookMetadata] = useMutation(query.UPDATE_BOOK, {})
  return (
    <Root>
      <ActionButton
        data-test-id="bookMetadata"
        onClick={e => {
          setIsOpen(true)
        }}
      >
        Metadata
      </ActionButton>
      <Modal fullSize isOpen={modalIsOpen}>
        <ModalHeader hideModal={() => setIsOpen(false)}>
          Metadata: <BookTitle>{book.title}</BookTitle>
        </ModalHeader>
        <ModalBody>
          <DragAndDrop>
            <FormBookMetadata
              dateformat={book.settings.formatPublicationDate}
              file={book.file}
              formikFormRef={modalRef}
              values={book}
            />
          </DragAndDrop>
        </ModalBody>
        <ModalFooter>
          <Button
            data-test-id="save-book-metadata"
            onClick={async () => {
              const formData = await modalRef.current.triggerSave()
              formData.metadata.author = formData.metadata.author.map(item =>
                omit(item, ['__typename', 'id']),
              )
              formData.metadata.editor = formData.metadata.editor.map(item =>
                omit(item, ['__typename', 'id']),
              )
              if (formData) {
                updateBookMetadata({
                  update: (store, { data: { updateBook } }) => {
                    // const data = store.readQuery({
                    //   query: query.GET_BOOK_USERS,
                    //   variables: {
                    //     id: updateBook.id,
                    //     input: {
                    //       skip: 0,
                    //       sort: { direction: 'asc', field: ['username'] },
                    //       take: 10,
                    //     },
                    //   },
                    // })
                    // data.getBook = Object.assign({}, data.getBook, {
                    //   updateBook,
                    // })
                    // // Write our data back to the cache.
                    // store.writeQuery({
                    //   data,
                    //   query: query.GET_BOOK_USERS,
                    //   variables: {
                    //     id: book.id,
                    //     input: {
                    //       skip: 0,
                    //       sort: { direction: 'asc', field: ['username'] },
                    //       take: 10,
                    //     },
                    //   },
                    // })
                  },
                  variables: { id: book.id, input: formData },
                })
                setIsOpen(false)
                Object.assign(book.settings, formData.settings)
              }
            }}
            primary
          >
            Save
          </Button>

          <Button
            color={th('colorPrimary')}
            data-test-id="cancel-book-metadata"
            onClick={() => setIsOpen(false)}
            outline
            size="small"
          >
            Cancel
          </Button>
        </ModalFooter>
      </Modal>
    </Root>
  )
}
