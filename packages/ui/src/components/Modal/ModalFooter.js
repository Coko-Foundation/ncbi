import React from 'react'
import styled from 'styled-components'
import PropTypes from 'prop-types'
import { th } from '@pubsweet/ui-toolkit'

const ModalFooterStyled = styled.div`
  margin-top: ${th('gridUnit')};
  min-height: 50px;
  background: #eeeeee;
  display: flex;
  width: 100%;
  margin-top: auto;
  padding: ${th('gridUnit')};
  display: flex;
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
