/* eslint-disable camelcase */
/* eslint-disable no-debugger */
/* eslint-disable prettier/prettier */
/* eslint-disable react/prop-types */
import React, { useState, useRef } from 'react'
import { useMutation } from '@apollo/react-hooks'
import styled from 'styled-components'
import Modal from 'react-modal'
import { Button } from '@pubsweet/ui'
import { th, darken } from '@pubsweet/ui-toolkit'
import moment from 'moment'
import {
  Modal as CreateModal,
  ModalBody,
  ModalFooter,
  ModalHeader,
} from '../../../components'
import { FormBookComponent } from '../Form'

import query from '../graphql'

Modal.setAppElement('#root')
Modal.defaultStyles.overlay.backgroundColor = 'rgba(0,0,0,0.8)'
const BookTitle = styled.span`
  color: ${darken('colorPrimary', 0.5)};
  font-family: ${th('fontInterface')};
`

const Root = styled.div`
  font-family: ${th('fontInterface')};
`

const StyledModal = styled(Modal)`
  width: 90%;
  > div {
    width: 100%;
  }

  position: fixed;
  top: 50%;
  left: 50%;
  -webkit-transform: translate(-50%, -50%);
  transform: translate(-50%, -50%);
`

export default ({ editMode, rowData, setRowData }) => {
  const [modalIsOpen, setIsOpen] = useState(true)
  const modalRef = useRef(null)

  const closeModal = () => {
    setRowData(null)
    setIsOpen(false)
  }

  const [updateBookComponent] = useMutation(query.UPDATE_BOOK_COMPONENT)
  return (
    <Root>
      <StyledModal isOpen={modalIsOpen}>
        <CreateModal width="90%">
          <ModalHeader hideModal={() => closeModal()}>
            <BookTitle>{rowData.title}</BookTitle>
          </ModalHeader>
          <ModalBody>
            <FormBookComponent formikFormRef={modalRef} values={rowData} />
          </ModalBody>
          <ModalFooter>
            <Button
              data-test-id="save-book-metadata"
              onClick={async () => {
                const formData = await modalRef.current.triggerSave()
                if (formData) {
                  // eslint-disable-next-line camelcase
                  const { date_created, date_updated } = formData.metadata
                  if (date_created) {
                    formData.metadata.date_created = moment(date_created)
                  } else {
                    delete formData.metadata.date_created
                  }
                  if (date_updated) {
                    formData.metadata.date_updated = moment(date_updated)
                  } else {
                    delete formData.metadata.date_updated
                  }
                  updateBookComponent({
                    variables: { id: rowData.id, input: formData },
                  })
                  closeModal()
                }
              }}
              primary
            >
              Save
            </Button>

            <Button
              data-test-id="cancel-book-metadata"
              onClick={() => closeModal()}
            >
              Cancel
            </Button>
          </ModalFooter>
        </CreateModal>
      </StyledModal>
    </Root>
  )
}
