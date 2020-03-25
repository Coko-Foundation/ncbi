/* eslint-disable no-debugger */
/* eslint-disable prettier/prettier */
/* eslint-disable react/prop-types */
import React, { useState } from 'react'
import { useMutation } from '@apollo/react-hooks'
import styled from 'styled-components'
import { v4 as uuidv4 } from 'uuid'
import Modal from 'react-modal'
import { Button } from '@pubsweet/ui'
import {
  Modal as CreateModal,
  ModalBody,
  ModalFooter,
  ModalHeader,
} from '../../../../components'
import { UserForm } from '../Form'

import query from '../../graphql'

Modal.setAppElement('#root')
Modal.defaultStyles.overlay.backgroundColor = 'rgba(0,0,0,0.8)'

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

export default (editMode, { refetchData, initialValues, cellData }) => {
  const [modalIsOpen, setIsOpen] = useState(false)
  const [validationAction, setValidationAction] = useState()

  console.log('title, values -- ', cellData, initialValues)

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
      <Button
        onClick={e => {
          setIsOpen(true)
        }}
        title={cellData}
      >
        test-{cellData}
      </Button>
      <StyledModal isOpen={modalIsOpen}>
        <CreateModal>
          <ModalHeader hideModal={() => setIsOpen(false)}>
            {editMode ? 'Edit User ' : 'Add User'}
          </ModalHeader>
          <ModalBody>
            <UserForm
              setValidationAction={setValidationActionWrapper}
              submitFn={values => {
                createOrg({ variables: { input: values } })
              }}
            />
          </ModalBody>
          <ModalFooter>
            <Button
              onClick={() => {
                validationAction()
                setIsOpen(false)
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
