/* eslint-disable react/prop-types */
import React, { useContext, useRef } from 'react'
import styled from 'styled-components'
import { useMutation } from '@apollo/client'
import { getOperationName } from '@apollo/client/utilities'
import PropTypes from 'prop-types'

import {
  Button,
  Modal,
  ModalBody as DefaultModalBody,
  ModalHeader,
  ModalFooter,
  Notification,
} from '../../../components'
import AccessForm from './AccessForm'
import ConstantsContext from '../../../../app/constantsContext'
import query from '../graphql'

const ModalBody = styled(DefaultModalBody)`
  flex-grow: 1;
  margin-bottom: 0;
`

const AccessModal = ({
  title,
  currentUser,
  setIsOpen,
  modalIsOpen,
  hideModal,
  funderNotes,
}) => {
  const [updateUserTeam] = useMutation(query.REQUEST_ACCESS_TO_ORGANISATION)
  const modalRef = useRef(null)
  const { s } = useContext(ConstantsContext)

  return (
    <Modal fullSize isOpen={modalIsOpen} role="dialog">
      <ModalHeader hideModal={hideModal}>{title}</ModalHeader>
      <ModalBody>
        <AccessForm formikFormRef={modalRef} funderNotes={funderNotes} />
      </ModalBody>

      <ModalFooter>
        <Button
          data-test-id="request-access"
          onClick={async () => {
            const formData = await modalRef.current.triggerSave()

            if (formData) {
              updateUserTeam({
                refetchQueries: [
                  getOperationName(query.GET_ORGANISATION_USERS),
                ],
                variables: {
                  id: formData.organisation.teams.find(tm => tm.role === 'user')
                    .id,
                  members: [
                    {
                      user: { id: currentUser.id },
                      awardNumber: formData?.['awardee.number'] || null,
                      awardeeAffiliation: formData?.['awardee.name'] || null,
                    },
                  ],
                },
              })
                .then(() => {
                  Notification({
                    type: 'success',
                    title: 'Request Submitted',
                    message:
                      "You'll be notified when the organization accepts your request ",
                    duration: 6000,
                  })
                })
                .catch(res => {
                  console.error(res)

                  Notification({
                    message: 'Could not submit request',
                    type: 'danger',
                    title: 'Error',
                  })
                })

              setIsOpen(false)
            }
          }}
          status="primary"
        >
          {s('form.requestAccess')}
        </Button>

        <Button
          data-test-id="cancel-request-access"
          onClick={() => setIsOpen(false)}
          outlined
          status="primary"
        >
          {s('form.cancel')}
        </Button>
      </ModalFooter>
    </Modal>
  )
}

AccessModal.propTypes = {
  hideModal: PropTypes.func.isRequired,
  funderNotes: PropTypes.node,
  modalIsOpen: PropTypes.bool,
  title: PropTypes.node,
}

AccessModal.defaultProps = {
  funderNotes: '',
  modalIsOpen: false,
  title: 'Organization access',
}

export default AccessModal
