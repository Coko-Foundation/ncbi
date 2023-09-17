import React from 'react'
import PropTypes from 'prop-types'
import styled from 'styled-components'
import { th } from '@pubsweet/ui-toolkit'
import Icon from './Icon'

const StyledTag = styled.span`
  align-items: center;
  background-color: ${({ color, blueTag }) =>
    blueTag ? th('colorBlueLight') : color || 'grey'};
  border-radius: 6px;
  color: ${({ blueTag }) => th(blueTag ? 'colorBlueDark' : 'colorTextReverse')};
  display: inline-flex;

  ${props =>
    props.size === 'small' &&
    `
    font-size: ${props.theme.fontSizeBaseVerySmall};
    line-height: 1;
    padding: 0 6px;
  `}

  padding: 2px 8px;

  > span:last-child {
    padding-right: 0;
  }
`

const Tag = props => {
  const { blueTag, color, label, onClickRemove, size } = props
  return (
    <StyledTag blueTag={blueTag} color={color} size={size}>
      <span>{label}</span>
      {onClickRemove && (
        <Icon color="white" onClick={onClickRemove} size={2}>
          x
        </Icon>
      )}
    </StyledTag>
  )
}

Tag.propTypes = {
  blueTag: PropTypes.bool,
  color: PropTypes.string,
  label: PropTypes.string.isRequired,
  onClickRemove: PropTypes.func,
  size: PropTypes.string,
}

Tag.defaultProps = {
  blueTag: false,
  color: 'grey',
  onClickRemove: null,
  size: 'middle',
}

export default Tag
