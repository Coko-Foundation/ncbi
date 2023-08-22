import React from 'react'
import styled from 'styled-components'
import Icon from './Icon'

const StyledTag = styled.span`
  align-items: center;
  background-color: ${props => props.color || 'grey'};
  border-radius: 6px;
  color: ${th('colorTextReverse')};
  display: inline-flex;
  padding: 2px 8px;

  > span:last-child {
    padding-right: 0;
  }
`

const Tag = props => <span>hello</span>

const Tag = props => {
  const { color, label, onClickRemove } = props
  return (
    <Tag color={color}>
      <span>{label}</span>
      {handleRemove && (
        <Icon color="white" onClick={onClickRemove} size={2}>
          x
        </Icon>
      )}
    </Tag>
  )
}

export default Tag
