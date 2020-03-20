/* eslint-disable react/prop-types */
import React from 'react'
import Modal from 'react-modal'
import styled from 'styled-components'
import { Confirm } from './'

const StyledModal = styled(Modal)`
  position: fixed;
  top: 50%;
  left: 50%;
  -webkit-transform: translate(-50%, -50%);
  transform: translate(-50%, -50%);
`

Modal.setAppElement('#root')
Modal.defaultStyles.overlay.backgroundColor = 'rgba(0,0,0,0.8)'

const DeleteConfirmation = ({
  title,
  confirmAction,
  setIsOpen,
  modalIsOpen,
}) => (
  <StyledModal isOpen={modalIsOpen}>
    <Confirm
      confirmAction={confirmAction}
      description="This action can't be reversed"
      hideModal={() => setIsOpen(false)}
      title={title}
      // "Are you sure you want to delete these organizations? "
    />
  </StyledModal>
)

export default DeleteConfirmation
