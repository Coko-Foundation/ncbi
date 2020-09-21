import React from 'react'
import { th } from '@pubsweet/ui-toolkit'
import { Action } from '@pubsweet/ui'
import styled from 'styled-components'

const ActionButton = styled(Action)`
  border: ${th('borderWidth')} ${th('borderStyle')} ${th('buttonBorderColor')};
  border-radius: ${th('borderRadius')};
  float: center;
  text-align: center;
  padding: 3px;
  color: #ffffff;
  width: 100%;
  height: 100%;
  text-decoration: none;
  :hover,
  :focus,
  :active {
    color: #ffffff;
    text-decoration: none;
  }
`
const ActionUI = props => <ActionButton {...props} />
export default ActionUI
