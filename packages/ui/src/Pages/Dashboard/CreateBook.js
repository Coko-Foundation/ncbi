/* eslint-disable sort-keys */
/* eslint-disable no-debugger */
/* eslint-disable prettier/prettier */
/* eslint-disable react/prop-types */
import React, { useState, useRef } from 'react'
import { useMutation } from '@apollo/react-hooks'
import styled from 'styled-components'
import { getOperationName } from 'apollo-utilities'
import Modal from 'react-modal'
import { Button } from '@pubsweet/ui'
import { th } from '@pubsweet/ui-toolkit'
import { confirmAlert } from 'react-confirm-alert' // Import
import 'react-confirm-alert/src/react-confirm-alert.css' // Import css

import {
  Modal as CreateModal,
  ModalBody,
  ModalFooter,
  ModalHeader,
  Dropdown,
  Notification,
} from '../../components'
import { FormBook } from './Form'

import query from './graphql'

Modal.setAppElement('#root')
Modal.defaultStyles.overlay.backgroundColor = 'rgba(0,0,0,0.8)'

const NewButton = styled(Dropdown)`
  background: white;
  margin: 0;
  padding-top: 0;
  padding-bottom: 0;
  height: 20px;
  color: ${th('colorPrimary')};
  border: ${th('borderWidth')} ${th('borderStyle')} ${th('colorPrimary')};
  border-radius: ${th('borderRadius')};

  &:hover {
    background: transparent;
  }
  &:focus {
    background: transparent;
  }
`
const OutlinedButton = styled(Button)`
  color: ${th('colorPrimary')};
  border: ${th('borderWidth')} ${th('borderStyle')} ${th('colorPrimary')};
  border-radius: ${th('borderRadius')};

  background: transparent;
  margin: 0 10px;

  &:hover {
    background: transparent;
  }
  &:focus {
    background: transparent;
  }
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

export default ({ searchValue }) => {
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
      <StyledModal isOpen={modalIsOpen}>
        <CreateModal>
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
                          // }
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
        </CreateModal>
      </StyledModal>
    </>
  )
}
