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
const NewButton = styled(Button)`
  color: ${th('colorPrimary')};
  border: ${th('borderWidth')} ${th('borderStyle')} ${th('colorPrimary')};
  border-radius: ${th('borderRadius')};

  background: white;
  margin: 0;
  padding-top: 0;
  padding-bottom: 0;
  height: 35px;

  &:hover {
    background: transparent;
  }
  &:focus {
    background: transparent;
  }
`

const OutlinedButton = styled(Button)`
  color: ${th('colorPrimary')};
  border: ${th('borderWidth')} ${th('borderStyle')} ${th('colorPrimary')};
  border-radius: ${th('borderRadius')};

  background: transparent;
  margin: 0 10px;

  &:hover {
    background: transparent;
  }
  &:focus {
    background: transparent;
  }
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
      <NewButton
        dataTestId="book-metadata"
        onClick={e => {
          setIsOpen(true)
        }}
        primary
        size="small"
      >
        Metadata
      </NewButton>
      <StyledModal isOpen={modalIsOpen}>
        <CreateModal width="90%">
          <ModalHeader hideModal={() => setIsOpen(false)}>
            Metadata: <BookTitle>{book.title}</BookTitle>
          </ModalHeader>
          <ModalBody>
            <DragAndDrop>
              <FormBookMetadata
                file={book.file}
                formikFormRef={modalRef}
                values={book}
                dateformat={book.settings.formatPublicationDate}
              />
            </DragAndDrop>
          </ModalBody>
          <ModalFooter>
            <Button
              data-test-id="save-book-metadata"
              onClick={async () => {
                const formData = await modalRef.current.triggerSave()

                formData.metadata.author = formData.metadata.author.filter(
                  function (props) {
                    delete props.__typename
                    delete props.id
                    return true
                  },
                )
                formData.metadata.editor = formData.metadata.editor.filter(
                  function (props) {
                    delete props.id
                    return true
                  },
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

            <OutlinedButton
              data-test-id="cancel-book-metadata"
              onClick={() => setIsOpen(false)}
              primary
            >
              Cancel
            </OutlinedButton>
          </ModalFooter>
        </CreateModal>
      </StyledModal>
    </Root>
  )
}
