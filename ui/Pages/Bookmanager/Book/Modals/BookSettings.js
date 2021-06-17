/* eslint-disable react/prop-types */
import React, { useState, useRef } from 'react'
import { useMutation } from '@apollo/client'
import { getOperationName } from '@apollo/client/utilities'
import styled from 'styled-components'
import { Action as ActionButton } from '@pubsweet/ui'
import { th, darken } from '@pubsweet/ui-toolkit'
import {
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
  Button,
  FixedLoader,
  Spinner,
} from '../../../../components'
import { FormBookSettings } from '../Form'

import query from '../../graphql'

const BookTitle = styled.span`
  color: ${darken('colorPrimary', 0.5)};
  font-family: ${th('fontInterface')};
`

const Root = styled.div`
  font-family: ${th('fontInterface')};
  width: 100%;
`

export default ({ refetchData, book }) => {
  const [modalIsOpen, setIsOpen] = useState(false)
  const modalRef = useRef(null)
  const [updateBookMetadata, { loading }] = useMutation(query.UPDATE_BOOK)
  return (
    <Root>
      <ActionButton
        data-test-id="bookSettings"
        onClick={e => {
          setIsOpen(true)
        }}
        outline
      >
        Settings
      </ActionButton>

      <Modal isOpen={modalIsOpen}>
        <ModalHeader hideModal={() => setIsOpen(false)}>
          Settings: <BookTitle>{book.title}</BookTitle>
        </ModalHeader>

        <ModalBody>
          <FormBookSettings formikFormRef={modalRef} values={book} />
        </ModalBody>

        <ModalFooter>
          <Button
            data-test-id="save-book-settings"
            onClick={async () => {
              const formData = await modalRef.current.triggerSave()

              if (formData) {
                delete formData.workflow

                updateBookMetadata({
                  refetchQueries: [getOperationName(query.GET_BOOK_USERS)],
                  variables: { id: book.id, input: formData },
                })

                setIsOpen(false)
                // Object.assign(book.settings, formData.settings)
              }
            }}
            status="primary"
          >
            Save
          </Button>

          <Button
            data-test-id="cancel-book-metadata"
            onClick={() => setIsOpen(false)}
            outlined
            status="primary"
          >
            Cancel
          </Button>
        </ModalFooter>
      </Modal>

      {loading && (
        <FixedLoader>
          <Spinner />
          Saving Settings
        </FixedLoader>
      )}
    </Root>
  )
}
