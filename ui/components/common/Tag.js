import React from 'react'
import PropTypes from 'prop-types'
import styled from 'styled-components'
import { th } from '@pubsweet/ui-toolkit'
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

// const Tag = props => <span>hello</span>

const Tag = props => {
  const { color, label, onClickRemove } = props
  return (
    <StyledTag color={color}>
      <span>{label}</span>
      <Icon color="white" onClick={onClickRemove} size={2}>
        x
      </Icon>
    </StyledTag>
  )
}

Tag.propTypes = {
  color: PropTypes.string,
  label: PropTypes.string.isRequired,
  onClickRemove: PropTypes.func,
}

Tag.defaultProps = {
  color: 'grey',
  onClickRemove: null,
}

export default Tag
