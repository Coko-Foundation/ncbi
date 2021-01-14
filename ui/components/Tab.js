/* eslint-disable react/prop-types */
import React from 'react'
import styled from 'styled-components'
import { th } from '@pubsweet/ui-toolkit'

const Item = styled.div`
  align-items: center;
  background: ${props => (props.isActive ? '#fff' : '#transparent')};
  border: ${props =>
    props.dynamic && props.isActive ? '1px solid #CBCBCB' : 'none'};
  border-bottom: none;
  border-radius: ${props => (props.isActive ? '4px 4px 0 0 ' : '0')};
  cursor: pointer;
  display: inline-flex;
  height: 42px;
  margin: ${props => (props.dynamic && props.isActive ? '0' : '1px')};
  margin-bottom: -1px;
  padding: 0 ${th('gridUnit')};

  > button {
    margin: 0 ${th('gridUnit')};
    ${props => (!props.isActive ? 'disabled' : 'enabled')};
  }
`

const Tab = ({ key, isActive, label, onClick, dynamic, dataTestId }) => (
  <Item
    data-test-id={dataTestId || 'tab'}
    dynamic={dynamic}
    isActive={isActive}
    key={key}
    onClick={onClick}
  >
    {label}
  </Item>
)

export default Tab
