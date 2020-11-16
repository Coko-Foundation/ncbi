import React from 'react'
import styled from 'styled-components'
import PropTypes from 'prop-types'
import { th } from '@pubsweet/ui-toolkit'

const ModalFooterStyled = styled.div`
  display: flex;
  height: calc(${th('gridUnit')}* 5);
  margin-top: auto;
  padding: calc(${th('gridUnit')}*2);

  button {
    margin-right: 12px;
  }
`

const ModalFooter = ({ children }) => (
  <ModalFooterStyled>{children}</ModalFooterStyled>
)

ModalFooter.propTypes = {
  /** The contents of the ModalFooter   */
  children: PropTypes.node,
}

ModalFooter.defaultProps = {
  children: null,
}

export default ModalFooter
