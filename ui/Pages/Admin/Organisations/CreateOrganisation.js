/* eslint-disable no-debugger */
/* eslint-disable prettier/prettier */
/* eslint-disable react/prop-types */
import React, { useContext, useState, useRef } from 'react'
import { useMutation } from '@apollo/react-hooks'
import { getOperationName } from 'apollo-utilities'
import styled from 'styled-components'
import { Button as UIButton, Button } from '@pubsweet/ui'
import { th } from '@pubsweet/ui-toolkit'
import {
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
  Notification,
} from '../../../components'
import { FormOrganisation } from './Form'
import ConstantsContext from '../../../../app/constantsContext'

import query from '../graphql'

const NewButton = styled(UIButton)`
  margin: 0;
  padding-top: 0;
  padding-bottom: 0;
  border: ${th('borderWidth')} ${th('borderStyle')} ${th('colorPrimary')};
  border-radius: ${th('borderRadius')};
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
        </Modal>
    </>
  )
}
