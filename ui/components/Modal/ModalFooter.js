import React from 'react'
import styled from 'styled-components'
import PropTypes from 'prop-types'
import { th } from '@pubsweet/ui-toolkit'

const ModalFooterStyled = styled.div`
  border-top: ${props => props.borderTop};
  display: flex;
  height: calc(${th('gridUnit')}* 5);
  margin-top: auto;
  padding: calc(${th('gridUnit')}*2);

  button {
    margin-right: 12px;
  }
`

const ModalFooter = ({ children, className, borderTop }) => (
  <ModalFooterStyled borderTop={borderTop} className={className}>
    {children}
  </ModalFooterStyled>
)

ModalFooter.propTypes = {
  /** The contents of the ModalFooter   */
  children: PropTypes.node,
  borderTop: PropTypes.string,
}

ModalFooter.defaultProps = {
  children: null,
  borderTop: null,
}

export default ModalFooter
