/* eslint-disable no-debugger */
/* eslint-disable react/prop-types */
import React from 'react'
import Modal from 'react-modal'
import styled from 'styled-components'
import { Confirm } from '../../../../components'

Modal.setAppElement('#root')
Modal.defaultStyles.overlay.backgroundColor = 'rgba(0,0,0,0.8)'

const StyledModal = styled(Modal)`
  position: fixed;
  top: 50%;
  left: 50%;
  -webkit-transform: translate(-50%, -50%);
  transform: translate(-50%, -50%);
`

const UpdateConfirmation = ({ confirmAction, setIsOpen, modalIsOpen }) => (
  <StyledModal isOpen={modalIsOpen}>
    <Confirm
      confirmAction={confirmAction}
      hideModal={() => setIsOpen(false)}
      title="Are you sure you want to update these organizations? "
    />
  </StyledModal>
)
export default UpdateConfirmation
