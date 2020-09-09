/* eslint-disable react/prop-types */
import React from 'react'
import styled from 'styled-components'
import { Button as UIButton } from '@pubsweet/ui'

const Button = styled(UIButton)`
  height: 36px;
  width: 100%;
  font-size: 12pt;
  font-family: 'Source Sans Pro';
  font-weight: 400;
  padding: 0;
  cursor: pointer;
  text-transform: none;
`
const SubmitButton = ({ ...props }) => <Button {...props}>{props.label}</Button>

export default SubmitButton
