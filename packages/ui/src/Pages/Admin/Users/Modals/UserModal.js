/* eslint-disable no-debugger */
/* eslint-disable prettier/prettier */
/* eslint-disable react/prop-types */
import React, { useState, useRef, useContext } from 'react'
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
  ModalMenu,
  Notification,
} from '../../../../components'
import { UserForm } from '../Form'
import query from '../../graphql'
import ConstantsContext from '../../../../../../client/app/constantsContext'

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
const OutlinedButton = styled(Button)`
  color: ${th('colorPrimary')};
  border: ${th('borderWidth')} ${th('borderStyle')} ${th('colorPrimary')};
  border-radius: ${th('borderRadius')};

  background: transparent;
  margin: 0;

  &:hover {
    background: transparent;
  }
  &:focus {
    background: transparent;
  }
`

export default ({ editMode, rowData, setRowData, teams, organizationName }) => {
  const [modalIsOpen, setIsOpen] = useState(true)
  const modalRef = useRef(null)
  const [userForm, setFormData] = useState(rowData)
  const { s } = useContext(ConstantsContext)
  const [updateNcbiUser] = useMutation(query.UPDATE_USER)

  const closeModal = () => {
    setRowData(null)
    setIsOpen(false)
  }

  const count = rowData.data.length - 1
  const prevProp =
    userForm.index !== 0
      ? e => {
          e.preventDefault()
          const prev = userForm.data[userForm.index - 1]
          setFormData(
            Object.assign(prev, {
              data: userForm.data,
              index: userForm.index - 1,
            }),
          )
        }
      : null

  const nextProp =
    count !== userForm.index
      ? e => {
          e.preventDefault()
          const next = userForm.data[userForm.index + 1]
          setFormData(
            Object.assign(next, {
              data: userForm.data,
              index: userForm.index + 1,
            }),
          )
        }
      : null

  return (
    <>
      <StyledModal isOpen={modalIsOpen}>
        <CreateModal>
          <ModalHeader hideModal={() => closeModal()}>
            {organizationName}:{' '}
            {editMode ? s('form.editUser') : s('form.addUser')}
          </ModalHeader>
          <ModalMenu
            current={userForm.data[userForm.index].givenName}
            next={nextProp}
            nextUser={
              userForm.index + 1 < userForm.data.length
                ? userForm.data[userForm.index + 1].givenName
                : ''
            }
            prev={prevProp}
            prevUser={
              userForm.index - 1 >= 0
                ? userForm.data[userForm.index - 1].givenName
                : ''
            }
          />
          <ModalBody>
            <UserForm
              formikFormRef={modalRef}
              teams={teams}
              values={userForm}
            />
          </ModalBody>
          <ModalFooter>
            <Button
              data-test-id="saveUserModal"
              onClick={() => {
                const formData = modalRef.current.triggerSave()
                if (formData) {
                  const { allTeams, ...savingValues } = formData

                  updateNcbiUser({
                    refetchQueries: [
                      getOperationName(query.GET_ORGANISATION_USERS),
                    ],
                    variables: { id: userForm.id, input: savingValues },
                  })
                  closeModal()
                  const message = s('notifications.succesUpdateUser').replace(
                    '$name',
                    savingValues.givenName,
                  )
                  Notification({ message })
                }
              }}
              primary
            >
              {s('form.save')}
            </Button>
            <OutlinedButton onClick={() => closeModal()} primary>
              {s('form.cancel')}
            </OutlinedButton>
          </ModalFooter>
        </CreateModal>
      </StyledModal>
    </>
  )
}
