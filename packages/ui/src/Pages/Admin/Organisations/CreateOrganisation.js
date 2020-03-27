/* eslint-disable no-debugger */
/* eslint-disable prettier/prettier */
/* eslint-disable react/prop-types */
import React, { useState } from 'react'
import { useMutation } from '@apollo/react-hooks'
import styled from 'styled-components'
import { v4 as uuidv4 } from 'uuid'
import Modal from 'react-modal'
import { Button } from '@pubsweet/ui'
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

const IconButton = styled(Button)`
  background: transparent;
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
  const [validationAction, setValidationAction] = useState()
  const [createOrg] = useMutation(query.CREATE_ORGANISATION, {
    onCompleted: () => {
      refetchData(uuidv4())
    },
  })

  const setValidationActionWrapper = action => {
    if (!validationAction) {
      setValidationAction(() => () => action())
    }
  }

  return (
    <>
      <IconButton
        onClick={e => {
          setIsOpen(true)
        }}
        primary
      >
        New Organization
      </IconButton>
      <StyledModal isOpen={modalIsOpen}>
        <CreateModal>
          <ModalHeader hideModal={() => setIsOpen(false)}>
            New Organization
          </ModalHeader>
          <ModalBody>
            <FormOrganisation
              setValidationAction={setValidationActionWrapper}
              submitFn={values => {
                createOrg({ variables: { input: values } })
                setIsOpen(false)
              }}
              values={{ email: '', name: '' }}
            />
          </ModalBody>
          <ModalFooter>
            <Button
              onClick={() => {
                validationAction()
                // setIsOpen(false)
              }}
              primary
            >
              Save
            </Button>
            <Button onClick={() => setIsOpen(false)}>Cancel</Button>
          </ModalFooter>
        </CreateModal>
      </StyledModal>
    </>
  )
}
