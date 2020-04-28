/* eslint-disable no-debugger */
/* eslint-disable prettier/prettier */
/* eslint-disable react/prop-types */
import React, { useState, useRef } from 'react'
import { useMutation } from '@apollo/react-hooks'
import { getOperationName } from 'apollo-utilities'
import styled from 'styled-components'
import Modal from 'react-modal'
import { Button } from '@pubsweet/ui'
import { th } from '@pubsweet/ui-toolkit'

import {
  Modal as CreateModal,
  ModalBody,
  ModalFooter,
  ModalHeader,
  // ModalMenu,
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
  color: ${th('colorPrimary')};
  font-family: ${th('fontInterface')};
  font-size: ${th('fontSizeBase')};
  line-height: ${th('gridUnit')};
  text-decoration: none;
`

const strToBool = s => {
  const regex = /^\s*(true|1|on)\s*$/i
  return regex.test(s)
}

export default ({ editMode, cellData, rowData, teams }) => {
  const [modalIsOpen, setIsOpen] = useState(false)
  const modalRef = useRef(null)

  const [updateNcbiUser] = useMutation(query.UPDATE_USER)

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
          {/* <ModalMenu current="current user" next={next} prev={previous} /> */}
          <ModalBody>
            <UserForm formikFormRef={modalRef} teams={teams} values={rowData} />
          </ModalBody>
          <ModalFooter>
            <Button
              onClick={() => {
                const formData = modalRef.current.triggerSave()
                if (formData) {
                  const { allTeams, ...savingValues } = formData
                  savingValues.teams.status = strToBool(
                    savingValues.teams.status,
                  )
                  updateNcbiUser({
                    refetchQueries: [
                      getOperationName(query.GET_ORGANISATION_USERS),
                    ],
                    variables: { id: rowData.id, input: savingValues },
                  })
                  setIsOpen(false)
                }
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
