import React from 'react'
import styled from 'styled-components'
import { th } from '@pubsweet/ui-toolkit'

const SelectUi = styled.select`
  display: block;
  width: 100%;
  background-color: transparent;
  border: none;
  border-bottom: 1px dashed grey;
  padding: 8px;
  font-size: ${th('fontSizeBaseSmall')};
  line-height: ${th('lineHeightBaseSmall')};
`
// eslint-disable-next-line react/prop-types
const Select = ({ children }) => <SelectUi>{children}</SelectUi>

const Label = styled.label`
  font-size: ${th('fontSizeBaseSmall')};
  line-height: ${th('lineHeightBaseSmall')};
  padding: 10px 10px 0 0;
`

export default { Label, Select }
