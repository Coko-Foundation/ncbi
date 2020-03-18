import React from 'react'
import styled from 'styled-components'
import PropTypes from 'prop-types'
// import { th } from '@pubsweet/ui-toolkit'

const ModalBodyStyled = styled.div`
  padding: 10px;
  margin-bottom: 10px;
  min-height: 550px !important;
`

const ModalBody = ({ children }) => (
  <ModalBodyStyled>{children}</ModalBodyStyled>
)

ModalBody.propTypes = {
  /** The contents of the ModalBody   */
  children: PropTypes.node,
}

ModalBody.defaultProps = {
  children: null,
}

export default ModalBody
