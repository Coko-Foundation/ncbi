/* eslint-disable no-debugger */
/* eslint-disable prettier/prettier */
/* eslint-disable react/prop-types */
import React, { useContext, useState, useRef } from 'react'
import { useMutation } from '@apollo/client'
import { getOperationName } from '@apollo/client/utilities'
import { th } from '@pubsweet/ui-toolkit'
import {
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
  Notification,
  Button,
} from '../../../components'
import { FormOrganisation } from '../Form'
import ConstantsContext from '../../../../app/constantsContext'

import query from '../graphql'

export default ({ refetchData }) => {
  const [modalIsOpen, setIsOpen] = useState(false)
  const modalRef = useRef(null)
  const [createOrg, { error }] = useMutation(query.CREATE_ORGANISATION)
  const { s } = useContext(ConstantsContext)

  return (
    <>
      <Button
        data-test-id="create-organisation"
        onClick={e => {
          setIsOpen(true)
        }}
        outlined
        status="primary"
      >
        {s('pages.button.newOrg')}
      </Button>
      <Modal isOpen={modalIsOpen}>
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
            status="primary"
          >
            {s('form.save')}
          </Button>

          <Button
            data-test-id="cancel-new-organisation"
            onClick={() => setIsOpen(false)}
            outlined
            status="primary"
          >
            {s('form.cancel')}
          </Button>
        </ModalFooter>
      </Modal>
    </>
  )
}
