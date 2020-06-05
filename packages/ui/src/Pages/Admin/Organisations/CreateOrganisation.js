/* eslint-disable no-debugger */
/* eslint-disable prettier/prettier */
/* eslint-disable react/prop-types */
import React, { useContext, useState, useRef } from 'react'
import { useMutation } from '@apollo/react-hooks'
import { getOperationName } from 'apollo-utilities'
import styled from 'styled-components'
import Modal from 'react-modal'
import { Button as UIButton, Button } from '@pubsweet/ui'
import { th } from '@pubsweet/ui-toolkit'
import {
  Modal as CreateModal,
  ModalBody,
  ModalFooter,
  ModalHeader,
  Notification,
} from '../../../components'
import { FormOrganisation } from './Form'
import ConstantsContext from '../../../../../client/app/constantsContext'

import query from '../graphql'

Modal.setAppElement('#root')
Modal.defaultStyles.overlay.backgroundColor = 'rgba(0,0,0,0.8)'

const NewButton = styled(UIButton)`
  margin: 0;
  padding-top: 0;
  padding-bottom: 0;
  border: ${th('borderWidth')} ${th('borderStyle')} ${th('colorPrimary')};
  border-radius: ${th('borderRadius')};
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
  const [createOrg, { error }] = useMutation(query.CREATE_ORGANISATION)
  const { s } = useContext(ConstantsContext)

  return (
    <>
      <NewButton
        data-test-id="create-organisation"
        onClick={e => {
          setIsOpen(true)
        }}
        primary
      >
        {s('pages.button.newOrg')}
      </NewButton>
      <StyledModal isOpen={modalIsOpen}>
        <CreateModal>
          <ModalHeader hideModal={() => setIsOpen(false)}>
            {s('pages.button.newOrg')}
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
                  createOrg({
                    refetchQueries: [getOperationName(query.GET_ORGANISATIONS)],
                    variables: { input: data },
                  })
                  setIsOpen(false)
                  const notification = {
                    message: error
                      ? s('notifications.errorNewOrg')
                      : s('notifications.successNewOrg'),
                    type: error ? 'danger' : 'success',
                  }
                  Notification(notification)
                }
              }}
              primary
            >
              {s('form.save')}
            </Button>

            <Button
              data-test-id="cancel-new-organisation"
              onClick={() => setIsOpen(false)}
            >
              {s('form.cancel')}
            </Button>
          </ModalFooter>
        </CreateModal>
      </StyledModal>
    </>
  )
}
