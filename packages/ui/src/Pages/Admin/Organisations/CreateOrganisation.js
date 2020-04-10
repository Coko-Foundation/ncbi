/* eslint-disable no-debugger */
/* eslint-disable prettier/prettier */
/* eslint-disable react/prop-types */
import React, { useState, useRef } from 'react'
import { useMutation } from '@apollo/react-hooks'
import styled from 'styled-components'
import { v4 as uuidv4 } from 'uuid'
import Modal from 'react-modal'
import { Button as UIButton, Button } from '@pubsweet/ui'
import { th } from '@pubsweet/ui-toolkit'

import {
  Modal as CreateModal,
  ModalBody,
  ModalFooter,
  ModalHeader,
} from '../../../components'
import { FormOrganisation } from './Form'

import query from '../graphql'

Modal.setAppElement('#root')
Modal.defaultStyles.overlay.backgroundColor = 'rgba(0,0,0,0.8)'

const NewButton = styled(UIButton)`
  background: transparent;
  margin: 0;
  padding-top: 0;
  padding-bottom: 0;
  color: ${th('colorPrimary')};
  border: ${th('borderWidth')} ${th('borderStyle')} ${th('colorPrimary')};
  border-radius: ${th('borderRadius')};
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
  width: 80%;
  position: fixed;
  top: 50%;
  left: 50%;
  -webkit-transform: translate(-50%, -50%);
  transform: translate(-50%, -50%);
`

export default ({ refetchData }) => {
  const [modalIsOpen, setIsOpen] = useState(false)
  const modalRef = useRef(null)
  const [createOrg] = useMutation(query.CREATE_ORGANISATION, {
    onCompleted: () => {
      refetchData(uuidv4())
    },
  })

  return (
    <>
      <NewButton
        data-test-id="create-organisation"
        onClick={e => {
          setIsOpen(true)
        }}
        primary
      >
        New Organization
      </NewButton>
      <StyledModal isOpen={modalIsOpen}>
        <CreateModal>
          <ModalHeader hideModal={() => setIsOpen(false)}>
            New Organization
          </ModalHeader>
          <ModalBody>
            <FormOrganisation formikFormRef={modalRef} />
          </ModalBody>
          <ModalFooter>
            <Button
              data-test-id="save-new-organisation"
              onClick={async () => {
                const data = await modalRef.current.triggerSave()
                if (data) {
                  createOrg({ variables: { input: data } })
                  setIsOpen(false)
                }
              }}
              primary
            >
              Save
            </Button>

            <Button
              data-test-id="cancel-new-organisation"
              onClick={() => setIsOpen(false)}
            >
              Cancel
            </Button>
          </ModalFooter>
        </CreateModal>
      </StyledModal>
    </>
  )
}
