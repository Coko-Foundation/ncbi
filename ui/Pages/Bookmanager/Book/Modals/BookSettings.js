/* eslint-disable no-debugger */
/* eslint-disable prettier/prettier */
/* eslint-disable react/prop-types */
import React, { useState, useRef } from 'react'
import { getOperationName } from 'apollo-utilities'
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
} from '../../../../components'
import { FormBookSettings } from '../Form'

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
  > div {
    width: 100%;
  }

  position: fixed;
  top: 50%;
  left: 50%;
  -webkit-transform: translate(-50%, -50%);
  transform: translate(-50%, -50%);
  width: 90%;
`

export default ({ refetchData, book }) => {
  const [modalIsOpen, setIsOpen] = useState(false)
  const modalRef = useRef(null)
  const [updateBookMetadata] = useMutation(query.UPDATE_BOOK)
  return (
    <Root>
      <NewButton
        data-test-id="bookSettings"
        onClick={e => {
          setIsOpen(true)
        }}
        primary
        size="small"
      >
        Settings
      </NewButton>
      <StyledModal isOpen={modalIsOpen}>
        <CreateModal width="90%">
          <ModalHeader hideModal={() => setIsOpen(false)}>
            Settings: <BookTitle>{book.title}</BookTitle>
          </ModalHeader>
          <ModalBody>
            <FormBookSettings formikFormRef={modalRef} values={book} />
          </ModalBody>
          <ModalFooter>
            <Button
              data-test-id="save-book-metadata"
              onClick={async () => {
                const formData = await modalRef.current.triggerSave()
                if (formData) {
                  delete formData.workflow
                  updateBookMetadata({
                    refetchQueries: [getOperationName(query.GET_BOOK_USERS)],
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
