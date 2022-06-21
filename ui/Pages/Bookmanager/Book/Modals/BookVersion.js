/* eslint-disable react/prop-types */
import React, { useState, useRef } from 'react'
import styled from 'styled-components'

import { th } from '@pubsweet/ui-toolkit'

import {
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
  Button,
} from '../../../../components'

import BookVersionForm from '../Form/teams/BookVersionForm'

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

const formStyle = {
  paddingInline: '25px',
  paddingBlock: '30px',
}

export default ({ book }) => {
  const [modalIsOpen, setIsOpen] = useState(false)
  const formRef = useRef(null)

  const handleClickButton = () => {
    setIsOpen(true)
  }

  const handleSubmit = () => {
    const formData = formRef.current.values
    // eslint-disable-next-line no-console
    console.log(formData)
  }

  const closeModal = () => {
    setIsOpen(false)
  }

  return (
    <>
      <Button
        data-test-id="bookSettings"
        onClick={handleClickButton}
        status="primary"
      >
        New version
      </Button>

      <Modal isOpen={modalIsOpen} onClose={closeModal} width="45vw">
        <div style={formStyle}>
          <ModalHeader border="transparent" hideModal={closeModal} icon="x">
            New Versions
          </ModalHeader>
          <ModalBody>
            <Title>Sub-heading if necessary</Title>
            <span>Some text about creating new versions. NCBI to provide </span>

            <BookVersionForm
              innerRef={formRef}
              versionName="pdf"
              versionNumber={2}
              workflow="xml"
            />
          </ModalBody>
          <ModalFooter border="transparent">
            <Container>
              <Button onClick={handleSubmit} status="primary">
                Create new Version
              </Button>

              <Button
                data-test-id="close-error-modal"
                iconPosition="end"
                onClick={() => setIsOpen(false)}
                outlined
                status="primary"
              >
                Close
              </Button>
            </Container>
          </ModalFooter>
        </div>
      </Modal>
    </>
  )
}
