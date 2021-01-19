/* eslint-disable sort-keys */
/* eslint-disable no-debugger */
/* eslint-disable prettier/prettier */
/* eslint-disable react/prop-types */
import React, { useState, useRef } from 'react'
import { useParams } from 'react-router-dom'
import { useMutation } from '@apollo/client'
import { getOperationName } from '@apollo/client/utilities'
import { Button } from '@pubsweet/ui'
import { th } from '@pubsweet/ui-toolkit'
import { confirmAlert } from 'react-confirm-alert' // Import
import 'react-confirm-alert/src/react-confirm-alert.css' // Import css
import {
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
  Notification,
} from '../../../components'
import { FormCollection } from '../Form'
import query from '../graphql'

export default () => {
  const [modalIsOpen, setIsOpen] = useState(false)
  const modalRef = useRef(null)
  const [createCollection] = useMutation(query.CREATE_COLLECTION)
  const { organizationid } = useParams()

  return (
    <>
      <Button
        color={th('colorPrimary')}
        data-test-id="create-colection-dashboard"
        onClick={() => setIsOpen(true)}
        outline
        size="small"
      >
        New Collection
      </Button>
      <Modal isOpen={modalIsOpen}>
        <ModalHeader hideModal={() => setIsOpen(false)}>
          New collection
        </ModalHeader>
        <ModalBody>
          <FormCollection formikFormRef={modalRef} />
        </ModalBody>
        <ModalFooter>
          <Button
            data-test-id="save-new-collection"
            onClick={async () => {
              const data = await modalRef.current.triggerSave()

              if (data) {
                confirmAlert({
                  title: 'Are you sure your publishing settings are correct?',
                  message:
                    'Only System Admins can change these settings after the collection is created',
                  buttons: [
                    {
                      label: 'Yes',
                      onClick: async () => {
                        data.organisationId = organizationid

                        await createCollection({
                          variables: { input: data },
                          refetchQueries: [
                            getOperationName(query.GET_DASHBOARD),
                          ],
                        })

                        Notification({
                          message: (
                            <>
                              Created collection: <br />
                              <i>{data.title}</i>
                            </>
                          ),
                        })

                        setIsOpen(false)
                      },
                    },
                    {
                      label: 'No',
                      onClick: () => {},
                    },
                  ],
                })
              }
            }}
            primary
          >
            Save
          </Button>

          <Button
            data-test-id="cancel-new-collection"
            onClick={() => setIsOpen(false)}
            primary
          >
            Cancel
          </Button>
        </ModalFooter>
      </Modal>
    </>
  )
}
