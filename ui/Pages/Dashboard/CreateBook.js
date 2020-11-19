/* eslint-disable sort-keys */
/* eslint-disable no-debugger */
/* eslint-disable prettier/prettier */
/* eslint-disable react/prop-types */
import React, { useState, useRef } from 'react'
import { useMutation } from '@apollo/client'
import { getOperationName } from '@apollo/client/utilities'
import styled from 'styled-components'
import { Button } from '@pubsweet/ui'
import { th } from '@pubsweet/ui-toolkit'
import { confirmAlert } from 'react-confirm-alert' // Import
import 'react-confirm-alert/src/react-confirm-alert.css' // Import css

import {
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
  Dropdown,
  Notification,
} from '../../components'
import { FormBook } from './Form'

import query from './graphql'

const NewButton = styled(Dropdown)`
  background: white;
  color: ${th('colorPrimary')};
  line-height: calc(${th('gridUnit')} * 3);
  margin: 0;
  padding-bottom: 0;
  padding-top: 0;

  &:hover {
    background: transparent;
  }

  &:focus {
    background: transparent;
  }
`
const OutlinedButton = styled(Button)`
  background: transparent;
  border: ${th('borderWidth')} ${th('borderStyle')} ${th('colorPrimary')};
  border-radius: ${th('borderRadius')};
  color: ${th('colorPrimary')};
  margin: 0 10px;

  &:hover {
    background: transparent;
  }

  &:focus {
    background: transparent;
  }
`

export default () => {
  const [modalIsOpen, setIsOpen] = useState(false)
  const modalRef = useRef(null)
  const [createBook] = useMutation(query.CREATE_BOOK)

  const itemsList = [
    {
      id: 1,
      onClick: () => {
        setIsOpen(true)
      },
      title: 'Book',
      dataTestId: 'newBook',
    },

    // eslint-disable-next-line sort-keys
    { id: 2, title: 'Collection', dataTestId: 'newCollection' },
  ]

  return (
    <>
      <NewButton
        dataTestId="create-from-dashboard"
        itemsList={itemsList}
        onClick={e => {}}
        primary
        size="small"
      >
        New
      </NewButton>
      <Modal isOpen={modalIsOpen}>
        <ModalHeader hideModal={() => setIsOpen(false)}>New Book</ModalHeader>
        <ModalBody>
          <FormBook formikFormRef={modalRef} />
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
                          refetchQueries: [getOperationName(query.GET_BOOKS)],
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

          <OutlinedButton
            data-test-id="cancel-new-book"
            onClick={() => setIsOpen(false)}
            primary
          >
            Cancel
          </OutlinedButton>
        </ModalFooter>
      </Modal>
    </>
  )
}
