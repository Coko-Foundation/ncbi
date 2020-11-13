/* eslint-disable no-unused-vars */
/* eslint-disable react/prop-types */
import React, { useState, useRef, useContext } from 'react'
import { useMutation } from '@apollo/react-hooks'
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
      <CreateModal isOpen={modalIsOpen}>
        <ModalHeader hideModal={() => closeModal()}>
          {organization ? s('form.inviteOrgAdmin') : s('form.inviteUser')}
        </ModalHeader>

        <ModalBody style={{ maxHeight: organization ? '20vh' : '40vh' }}>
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
    </>
  )
}
