import React from 'react'
import styled from 'styled-components'
import PropTypes from 'prop-types'

import { th, grid } from '@pubsweet/ui-toolkit'

const ModalFooterStyled = styled.div`
  border-top: 1px solid
    ${props => (props.border ? props.border : th('colorBorder'))};
  display: flex;
  height: ${grid(5)};
  justify-content: flex-end;
  margin-top: auto;
  padding: ${grid(1)};
`

const ModalFooter = ({ children, className, border }) => (
  <ModalFooterStyled border={border} className={className}>
    {children}
  </ModalFooterStyled>
)

ModalFooter.propTypes = {
  /** The contents of the ModalFooter   */
  border: PropTypes.string,
  children: PropTypes.node,
}

ModalFooter.defaultProps = {
  children: null,
  border: null,
}

export default ModalFooter
