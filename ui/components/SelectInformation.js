/* eslint-disable react/prop-types */
import React from 'react'
// import Modal from 'react-modal'
// import styled from 'styled-components'
import Information from './Information'

// Modal.setAppElement('#root')
// Modal.defaultStyles.overlay.backgroundColor = 'rgba(0,0,0,0.8)'

// const StyledModal = styled(Modal)`
//   position: fixed;
//   top: 50%;
//   left: 50%;
//   -webkit-transform: translate(-50%, -50%);
//   transform: translate(-50%, -50%);
// `

const SelectInformation = ({ setIsOpen, modalIsOpen }) => (
  // <StyledModal isOpen={modalIsOpen}>
  <Information
    hideModal={() => setIsOpen(false)}
    isOpen={modalIsOpen}
    title="Select at least one record"
    type="warning"
  />
  // </StyledModal>
)

export default SelectInformation
