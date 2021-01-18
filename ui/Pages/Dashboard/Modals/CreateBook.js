/* eslint-disable react/prop-types */
import React, { useState, useRef } from 'react'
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
import { FormBook } from '../Form'

import query from '../graphql'

export default ({ organization }) => {
  const [modalIsOpen, setIsOpen] = useState(false)
  const modalRef = useRef(null)
  const [createBook] = useMutation(query.CREATE_BOOK)

  return (
    <>
      {organization.settings?.bookCompProcessing?.word && (
        <Button
          color={th('colorPrimary')}
          data-test-id="newBook"
          onClick={() => setIsOpen(true)}
          outline
          size="small"
        >
          New Book
        </Button>
      )}
      <Modal isOpen={modalIsOpen}>
        <ModalHeader hideModal={() => setIsOpen(false)}>New Book</ModalHeader>
        <ModalBody>
          <FormBook formikFormRef={modalRef} organization={organization} />
        </ModalBody>
        <ModalFooter>
          <Button
            data-test-id="save-new-book"
            onClick={async () => {
              const data = await modalRef.current.triggerSave()

              if (data) {
                confirmAlert({
                  title: 'Are you sure your publishing settings are correct?',
                  message:
                    'Only System Admins can change these settings after the book is created',
                  buttons: [
                    {
                      label: 'Yes',
                      onClick: async () => {
                        await createBook({
                          refetchQueries: [
                            getOperationName(query.GET_DASHBOARD),
                          ],
                          variables: { input: data },
                        })

                        Notification({
                          message: (
                            <>
                              Created Book: <br />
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
            color={th('colorPrimary')}
            data-test-id="cancel-new-book"
            onClick={() => setIsOpen(false)}
            outline
            size="small"
          >
            Cancel
          </Button>
        </ModalFooter>
      </Modal>
    </>
  )
}
