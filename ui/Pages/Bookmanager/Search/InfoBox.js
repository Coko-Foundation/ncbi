import React from 'react'
import PropTypes from 'prop-types'
import styled from 'styled-components'

const InfoBoxWrapper = styled.div`
  background-color: white;
  border: 2px solid #ccc;
  border-radius: 5px;
  left: 50%;
  padding: 20px;
  position: fixed;
  top: 50%;
  transform: translate(-50%, -50%);
  z-index: 1000;
`

const CloseIcon = styled.span`
  cursor: pointer;
  position: absolute;
  right: 10px;
  top: 10px;
`

const InfoBox = ({ onClose }) => {
  return (
    <InfoBoxWrapper>
      <CloseIcon onClick={onClose}>X</CloseIcon>
      <div>You are looking at search results and not the dashboard.</div>
    </InfoBoxWrapper>
  )
}

InfoBox.propTypes = {
  onClose: PropTypes.func.isRequired,
}

export default InfoBox
