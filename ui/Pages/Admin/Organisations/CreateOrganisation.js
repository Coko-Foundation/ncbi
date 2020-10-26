/* eslint-disable no-debugger */
/* eslint-disable prettier/prettier */
/* eslint-disable react/prop-types */
import React, { useContext, useState, useRef } from 'react'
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
  Notification,
} from '../../../components'
import { FormOrganisation } from './Form'
import ConstantsContext from '../../../../app/constantsContext'

import query from '../graphql'

Modal.setAppElement('#root')
Modal.defaultStyles.overlay.backgroundColor = 'rgba(0,0,0,0.8)'

const StyledModal = styled(Modal)`
  > div {
    width: 100%;
  }
  width: 90%;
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
      <Button
        color={th('colorPrimary')}
        data-test-id="create-organisation"
        onClick={e => {
          setIsOpen(true)
        }}
        outline
        size="small"
      >
        {s('pages.button.newOrg')}
      </Button>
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
