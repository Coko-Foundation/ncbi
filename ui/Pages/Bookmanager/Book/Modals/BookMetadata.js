/* eslint-disable camelcase */
/* eslint-disable no-debugger */
/* eslint-disable prettier/prettier */
/* eslint-disable react/prop-types */
import React, { useState, useRef } from 'react'
import { useMutation } from '@apollo/react-hooks'
import styled from 'styled-components'
import Modal from 'react-modal'
import { Button } from '@pubsweet/ui'
import { th, darken } from '@pubsweet/ui-toolkit'
import { omit } from 'lodash'
import {
  Modal as CreateModal,
  ModalBody,
  ModalFooter,
  ModalHeader,
  DragAndDrop,
} from '../../../../components'
import { FormBookMetadata } from '../Form'

import query from '../../graphql'

Modal.setAppElement('#root')
Modal.defaultStyles.overlay.backgroundColor = 'rgba(0,0,0,0.8)'
const BookTitle = styled.span`
  color: ${darken('colorPrimary', 0.5)};
  font-family: ${th('fontInterface')};
`
const Root = styled.div`
  font-family: ${th('fontInterface')};
`
const StyledModal = styled(Modal)`
  @media (max-width: '1024px') {
    width: 75%;
  }

  width: 95%;
  > div {
    width: 100%;
  }

  position: fixed;
  top: 50%;
  left: 50%;
  -webkit-transform: translate(-50%, -50%);
  transform: translate(-50%, -50%);
`

export default ({ book }) => {
  const [modalIsOpen, setIsOpen] = useState(false)
  const modalRef = useRef(null)
  const [updateBookMetadata] = useMutation(query.UPDATE_BOOK, {})
  return (
    <Root>
      <Button
        color={th('colorWhite')}
        data-test-id="bookMetadata"
        onClick={e => {
          setIsOpen(true)
        }}
        outline
        size="small"
      >
        <span>Metadata</span>
      </Button>
      <StyledModal isOpen={modalIsOpen}>
        <CreateModal width="90%">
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
        </CreateModal>
      </StyledModal>
    </Root>
  )
}
