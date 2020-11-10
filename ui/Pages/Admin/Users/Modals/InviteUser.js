/* eslint-disable no-unused-vars */
/* eslint-disable no-debugger */
/* eslint-disable prettier/prettier */
/* eslint-disable react/prop-types */
/* stylelint-disable property-no-vendor-prefix */
import React, { useState, useRef, useContext } from 'react'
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
} from '../../../../components'
import { InviteUserAdminForm, InviteUserOrgForm } from '../Form'
import query from '../../graphql'
import ConstantsContext from '../../../../../app/constantsContext'

Modal.setAppElement('#root')
Modal.defaultStyles.overlay.backgroundColor = 'rgba(0,0,0,0.8)'

const StyledModal = styled(Modal)`
  left: 50%;
  position: fixed;
  top: 50%;
  -webkit-transform: translate(-50%, -50%);
  transform: translate(-50%, -50%);
  width: 80%;

  > div {
    width: 100%;
  }
`

export default ({ organization }) => {
  const [modalIsOpen, setIsOpen] = useState(false)
  const modalRef = useRef(null)
  const { s } = useContext(ConstantsContext)

  const closeModal = () => {
    setIsOpen(false)
  }

  return (
    <>
      {/* <Button
        color={th('colorPrimary')}
        onClick={() => setIsOpen(true)}
        outline
        size="small"
      >
        {organization ? s('form.inviteOrgAdmin') : s('form.inviteUser')}
      </Button> */}
      <StyledModal isOpen={modalIsOpen}>
        <CreateModal>
          <ModalHeader hideModal={() => closeModal()}>
            {organization ? s('form.inviteOrgAdmin') : s('form.inviteUser')}
          </ModalHeader>

          <ModalBody>
            {organization ? (
              <InviteUserOrgForm formikFormRef={modalRef} />
            ) : (
              <InviteUserAdminForm formikFormRef={modalRef} />
            )}
          </ModalBody>
          <ModalFooter>
            <Button
              data-test-id="saveUserModal"
              onClick={() => {
                const formData = modalRef.current.triggerSave()
                if (formData) {
                  // Mutation here to invite user
                  closeModal()
                  // const message = s('notifications.succesUpdateUser').replace(
                  //   '$name',
                  //   savingValues.givenName,
                  // )
                  // Notification({ message })
                }
              }}
              primary
            >
              {s('form.sendInvitation')}
            </Button>

            <Button
              color={th('colorPrimary')}
              onClick={() => closeModal()}
              outline
              size="small"
            >
              {s('form.cancel')}
            </Button>
          </ModalFooter>
        </CreateModal>
      </StyledModal>
    </>
  )
}
