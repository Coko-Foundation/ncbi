/* eslint-disable no-debugger */
/* eslint-disable react/prop-types */
import React from 'react'
// import Modal from 'react-modal'
// import styled from 'styled-components'
import Confirm from './Confirm'

// Modal.setAppElement('#root')
// Modal.defaultStyles.overlay.backgroundColor = 'rgba(0,0,0,0.8)'

// const StyledModal = styled(Modal)`
//   position: fixed;
//   top: 50%;
//   left: 50%;
//   -webkit-transform: translate(-50%, -50%);
//   transform: translate(-50%, -50%);
//   z-index: 99999;
// `

const UpdateConfirmation = ({
  // title,
  confirmAction,
  setIsOpen,
  modalIsOpen,
  ...props
}) => (
  // <StyledModal isOpen={modalIsOpen}>
  <Confirm
    confirmAction={confirmAction}
    hideModal={() => setIsOpen(false)}
    isOpen={modalIsOpen}
    // title={title}

    {...props}
  />
  // </StyledModal>
)

export default UpdateConfirmation
