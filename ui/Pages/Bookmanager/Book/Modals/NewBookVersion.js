/* eslint-disable react/prop-types */
import React, { useState, useRef } from 'react'
import { useMutation } from '@apollo/client'
import styled from 'styled-components'
import { th } from '@pubsweet/ui-toolkit'
import query from '../../graphql'

import {
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
  Button,
  Notification,
} from '../../../../components'

import NewBookVersionForm from '../Form/NewBookVersionForm'

const Title = styled.p`
  font-family: ${th('fontInerface')};
  font-size: 12pt;
  font-weight: 600;
  padding: 5;
`

const Container = styled.div`
  display: flex;
  flex-direction: row;
  justify-content: space-between;
  width: 100%;
`

const Severities = styled.ul`
  list-style: disc;
  margin: 0;
`

export default ({ book }) => {
  const [modalIsOpen, setIsOpen] = useState(false)
  const formRef = useRef(null)

  const [createNewBookVersion, { loading: isSaving }] = useMutation(
    query.CREATE_NEW_BOOK_VERSION,
  )

  const handleClickButton = () => {
    setIsOpen(true)
  }

  const handleSubmit = () => {
    const formData = formRef.current.values

    const transformed = {
      bookId: book.id,
      fundedContentType: formData.fundedContentType,
      workflow: formData.workflow,
      version: formData.version.toString(),
    }

    createNewBookVersion({
      variables: { input: transformed },
    })
      .then(() => {
        setIsOpen(false)

        Notification({
          type: 'success',
          message: 'Book Version created successfully',
        })
      })
      .catch(res => {
        console.error(res)

        Notification({
          message: `Could not create new book Version - ${res.message}`,
          type: 'danger',
          title: 'Error',
        })
      })
  }

  const closeModal = () => {
    setIsOpen(false)
  }

  const newBookVersion = book.version ? Number(book.version) : 1

  return (
    <>
      <Button
        data-test-id="bookSettings"
        onClick={handleClickButton}
        status="primary"
      >
        New versidfon
      </Button>

      <Modal isOpen={modalIsOpen} onClose={closeModal} width="45vw">
        <ModalHeader hideModal={closeModal}>New Versions</ModalHeader>
        <ModalBody>
          <Title>For changes to status and scientific content</Title>
          <span>
            You should create a new version under the following events:
          </span>
          <Severities>
            <li>
              The status or format of the content changes in the publisher’s
              publishing workflow.
            </li>
            <li>
              The publisher has reviewed and substantively updated the
              scientific or scholarly content in a new published version under
              the same persistent identifier.
            </li>
          </Severities>

          <NewBookVersionForm
            innerRef={formRef}
            isSaving={isSaving}
            version={newBookVersion + 1}
          />
        </ModalBody>
        <ModalFooter>
          <Container>
            <Button onClick={handleSubmit} status="primary">
              Create new version
            </Button>

            <Button
              data-test-id="close-error-modal"
              iconPosition="end"
              onClick={() => setIsOpen(false)}
              outlined
              status="primary"
            >
              Cancel
            </Button>
          </Container>
        </ModalFooter>
      </Modal>
    </>
  )
}
