import React from 'react'
import styled from 'styled-components'
import PropTypes from 'prop-types'
import { th } from '@pubsweet/ui-toolkit'

const ModalStyled = styled.div`
  background-color: #fff;
  color: ${th('colorText')};
  font-family: ${th('fontReading')};
  line-height: ${th('lineHeightBase')};
  border-bottom: 1px solid ${th('colorBorder')};
  width: ${props => props.width};
  overflow-y: hidden;
  overflow-x: hidden;
  display: flex;
  flex-direction: column;
`

const Modal = ({ children, width }) => (
  <ModalStyled width={width}>{children}</ModalStyled>
)

Modal.propTypes = {
  /** The contents of the Modal   */
  children: PropTypes.node,
  width: PropTypes.string,
}

Modal.defaultProps = {
  children: null,
  width: '80%',
}

export default Modal
