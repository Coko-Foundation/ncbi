/* eslint-disable react/prop-types */
import React from 'react'
import styled from 'styled-components'

const Text = styled.div`
  margin-top: 20px;
  color: ${props => props.theme.colorSuccess};
`
const SuccessText = ({ children }) => <Text>{children}</Text>
export default SuccessText
