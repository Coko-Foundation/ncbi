/* eslint-disable no-debugger */
/* eslint-disable prettier/prettier */
/* eslint-disable react/prop-types */
import React, { useState, useRef } from 'react'
import { useMutation } from '@apollo/react-hooks'
import styled from 'styled-components'
import Modal from 'react-modal'
import { Button } from '@pubsweet/ui'
import { th } from '@pubsweet/ui-toolkit'
import {
  Modal as CreateModal,
  ModalBody,
  ModalFooter,
  ModalHeader,
} from '../../../components'
import query from '../graphql'

Modal.setAppElement('#root')
Modal.defaultStyles.overlay.backgroundColor = 'rgba(0,0,0,0.8)'

const Root = styled.div`
  font-family: ${th('fontInterface')};
`
const NewButton = styled(Button)`
  background: grey;
  &:hover {
    background: grey;
  }
  &:focus {
    background: grey;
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
const Part = styled.span`
  font-family: ${th('fontInterface')};
  margin-right: 20px;
  margin-left: 20px;
`
const Body = styled.div`
  font-family: ${th('fontInterface')};
  margin: 20px;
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

export default ({ refetchData, book, bookComponent, ...props }) => {
  const [modalIsOpen, setIsOpen] = useState(false)
  const modalRef = useRef(null)
  const [updateBookMetadata] = useMutation(query.UPDATE_BOOK)
  return (
    <Root>
      <NewButton
        dataTestId="book-comp-publish"
        onClick={e => {
          setIsOpen(true)
        }}
        primary
        size="small"
        {...props}
      >
        Publish
      </NewButton>
      <StyledModal isOpen={modalIsOpen}>
        <CreateModal width="90%">
          <ModalHeader hideModal={() => setIsOpen(false)}>
            <Part>
              <strong>Publish</strong>
            </Part>
            <Part> Version 1 </Part>
            <Part> Status: Ready to publish </Part>
          </ModalHeader>
          <ModalBody>
            <Body>
              Are you sure you want to publish{' '}
              <strong>{bookComponent.title}</strong>
            </Body>
          </ModalBody>
          <ModalFooter>
            <Button
              data-test-id="save-book-comp-publish"
              onClick={async () => {
                const formData = await modalRef.current.triggerSave()
                if (formData) {
                  updateBookMetadata({
                    variables: { id: book.id, input: formData },
                  })
                  setIsOpen(false)
                  Object.assign(book.settings, formData.settings)
                }
              }}
              primary
            >
              Publish
            </Button>

            <OutlinedButton
              data-test-id="cancel-book-comp-publish"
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
