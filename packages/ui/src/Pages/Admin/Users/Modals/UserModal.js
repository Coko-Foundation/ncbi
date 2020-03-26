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
const Title = styled.span`
  cursor: pointer;
  font-weight: bold;
`

export default ({ editMode, refetchData, cellData, rowData, teams }) => {
  const [modalIsOpen, setIsOpen] = useState(false)
  const [validationAction, setValidationAction] = useState()

  const [updateNcbiUser] = useMutation(query.UPDATE_USER, {
    onCompleted: () => {
      refetchData(uuidv4())
    },
  })

  const setValidationActionWrapper = action => {
    if (!validationAction) {
      setValidationAction(() => () => action())
    }
  }
  console.log(teams, '54444444')
  return (
    <>
      <Title
        onClick={e => {
          setIsOpen(true)
        }}
      >
        {cellData}
      </Title>
      <StyledModal isOpen={modalIsOpen}>
        <CreateModal>
          <ModalHeader hideModal={() => setIsOpen(false)}>
            {editMode ? 'Edit User ' : 'Add User'}
          </ModalHeader>
          <ModalBody>
            <UserForm
              setValidationAction={setValidationActionWrapper}
              submitFn={values => {
                updateNcbiUser({ variables: { id: rowData.id, input: values } })
              }}
              teams={teams}
              values={rowData}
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
