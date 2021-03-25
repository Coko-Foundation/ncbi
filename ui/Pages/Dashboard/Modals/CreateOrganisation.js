/* eslint-disable no-debugger */
/* eslint-disable prettier/prettier */
/* eslint-disable react/prop-types */
import React, { useContext, useState, useRef } from 'react'
import { useMutation } from '@apollo/client'
import { getOperationName } from '@apollo/client/utilities'
// import { th } from '@pubsweet/ui-toolkit'
import {
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
  Notification,
  Button,
  Spinner,
} from '../../../components'
import { FormOrganisation } from '../Form'
import ConstantsContext from '../../../../app/constantsContext'

import query from '../graphql'

export default ({ refetchData }) => {
  const [modalIsOpen, setIsOpen] = useState(false)
  const modalRef = useRef(null)
  const [createOrg, { loading }] = useMutation(query.CREATE_ORGANISATION)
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
          {loading ? (
            <>
              <Spinner />
              Creating organization
            </>
          ) : (
            s('pages.button.newOrg')
          )}
        </ModalHeader>
        <ModalBody>
          <FormOrganisation formikFormRef={modalRef} />
        </ModalBody>
        <ModalFooter>
          <Button
            data-test-id="save-new-organisation"
            disabled={loading}
            onClick={async () => {
              const data = await modalRef.current.triggerSave()

              if (data) {
                await createOrg({
                  refetchQueries: [getOperationName(query.GET_ORGANISATIONS)],
                  variables: { input: data },
                })
                  .then(res => {
                    setIsOpen(false)

                    const notification = {
                      message: s('notifications.successNewOrg'),
                      type: 'success',
                    }

                    Notification(notification)
                  })
                  .catch(res => {
                    const errDetail = res.graphQLErrors[0].extensions.detail
                    let errorMessage = ''

                    if (
                      typeof errDetail === 'string' ||
                      errDetail instanceof String
                    ) {
                      errorMessage =
                        `${errDetail}`.replace(/[<>]/g, "'") ||
                        s('notifications.errorNewOrg')
                    } else {
                      const keys = Object.keys(
                        res.graphQLErrors[0].extensions.detail,
                      )

                      const messages = []

                      if (keys.length > 0) {
                        keys.forEach(item => {
                          messages.push(
                            res.graphQLErrors[0].extensions.detail[item],
                          )
                        })
                      }

                      errorMessage = messages.join(x => `${x}<br/>`)
                    }

                    const notification = {
                      message: errorMessage,
                      type: 'danger',
                      title: res.graphQLErrors[0]?.message,
                    }

                    Notification(notification)
                  })
              }
            }}
            status="primary"
          >
            {s('form.save')}
          </Button>

          <Button
            data-test-id="cancel-new-organisation"
            disabled={loading}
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
