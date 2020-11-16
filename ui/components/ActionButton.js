import React from 'react'
import { th } from '@pubsweet/ui-toolkit'
import { Action } from '@pubsweet/ui'
import styled from 'styled-components'

const ActionUI = styled(Action)`
  border: ${th('borderWidth')} ${th('borderStyle')} ${th('buttonBorderColor')};
  border-radius: ${th('borderRadius')};
  color: ${th('colorWhite')};

  float: center;
  height: 100%;
  line-height: 24px;
  margin: 0;
  padding: 3px;
  text-align: center;
  text-decoration: none;
  width: 100%;

  :hover,
  :focus,
  :active {
    border: ${th('borderWidth')} ${th('borderStyle')} ${th('buttonBorderColor')};
    color: ${th('colorWhite')};
    text-decoration: none;
  }
`
// eslint-disable-next-line react/jsx-props-no-spreading
const ActionButton = props => <ActionUI {...props} />
export default ActionButton
