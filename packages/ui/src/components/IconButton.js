/* eslint-disable no-nested-ternary */
import React from 'react'
import PropTypes from 'prop-types'
import styled from 'styled-components'
import { Button as UIButton, Icon as UIIcon } from '@pubsweet/ui'
import { override, th } from '@pubsweet/ui-toolkit'

const Icon = styled(UIIcon)`
  width: 20px;
  margin: ${props => (props.marginRight ? '0 4px 0 0' : '0 auto')};
  padding: 0;
  ${override('ui.Button.Icon')};
`

const StyledButtonIcon = styled(UIButton)`
  background-color: ${props =>
    props.primary ? '#205493' : props.secondary ? '#5792D8' : 'transparent'};
  border: ${th('borderWidth')} ${th('borderStyle')};
  border-color: ${props =>
    props.danger ? '#E31C3D' : props.secondary ? '#5792D8' : '#205493'};
  border-radius: 2px;
  font-family: ${th('fontInterface')};
  font-size: ${th('fontSizeBase')};
  height: calc(${th('gridUnit')} * 4);
  line-height: 100%;
  min-width: calc(${th('gridUnit')} * 4);
  text-transform: none;
  display: flex;
  text-align: center;
  align-content: center;
  align-items: center;

  &:hover,
  &:active,
  &:focus {
    border-color: ${props =>
      props.danger ? '#B40422' : props.secondary ? '#5792D8' : '#205493'};
    border-style: ${th('borderStyle')};
    border-width: ${th('borderWidth')};
  }
  &:hover {
    cursor: pointer;
  }
`

const StyledButton = styled(UIButton)`
  background: ${props =>
    props.primary ? '#205493' : props.secondary ? '#5792D8' : 'transparent'};
  border: ${th('borderWidth')} ${th('borderStyle')};
  border-color: ${props =>
    props.danger ? '#B40422' : props.secondary ? '#5792D8' : '#205493'};
  border-radius: 2px;
  padding: 0 ${th('gridUnit')};
  font-family: ${th('fontInterface')};
  font-size: ${th('fontSizeBase')};
  color: ${props => (props.primary || props.secondary ? '#fff' : '#205493')};
  text-transform: none;
  text-decoration: none;
  min-height: calc(${th('gridUnit')} * 4);
  line-height: 100%;
  min-width: calc(${th('gridUnit')} * 6);
  text-align: center;
  display: flex;
  align-content: center;
  align-items: center;

  &:hover,
  &:active,
  &:focus {
    background: ${props =>
      props.primary ? '#205493' : props.secondary ? '#5792D8' : 'transparent'};
    color: ${props => (props.primary || props.secondary ? '#fff' : '#205493')};
    border-color: ${props =>
      props.danger ? '#B40422' : props.secondary ? '#5792D8' : '#205493'};
    border-style: ${th('borderStyle')};
    border-width: ${th('borderWidth')};
  }
  &:hover {
    cursor: pointer;
  }

  &:disabled {
    cursor: not-allowed;
  }
`

/**
 * A component that can display a Button
 */

// eslint-disable-next-line react/prop-types
const IconButton = ({ children, icon, iconPosition, ...props }) =>
  children == null && icon !== null ? (
    <StyledButtonIcon {...props}>
      <Icon
        color={props.danger ? '#e31c3d' : '#205493'}
        data-testid="iconButton"
        primary={props.primary}
        {...props}
      >
        {icon}{' '}
      </Icon>
    </StyledButtonIcon>
  ) : (
    <StyledButton {...props} data-test-id="iconButton">
      {icon && iconPosition === 'start' && (
        <Icon
          color={props.danger ? '#E31C3D' : '#205493'}
          data-testid="leftIconButton"
          marginRight
          primary={props.primary}
          {...props}
        >
          {icon}{' '}
        </Icon>
      )}
      <span>{children}</span>
      {icon && iconPosition === 'end' && (
        <Icon
          data-testid="rightIconButton"
          {...props}
          color={props.danger ? '#E31C3D' : '#205493'}
        >
          {icon}{' '}
        </Icon>
      )}
    </StyledButton>
  )

IconButton.propTypes = {
  /** The contents of the button (text, icon etc.) */
  children: PropTypes.node,
  /** ID to be used in test selectors */
  'data-test-id': PropTypes.string,
  /** Icon name (An icon name, from the Feather icon set.) */
  icon: PropTypes.string,
  /** Icon Position (Defines the position of the icon (if is is at the start of the button , or at the end)) */
  iconPosition: PropTypes.oneOf(['start', 'end']),
  /** Makes button a primary button */
  primary: PropTypes.bool,
  /** Makes button a primary button */
  danger: PropTypes.bool,
}

IconButton.defaultProps = {
  children: null,
  'data-test-id': 'button',
  icon: null,
  iconPosition: 'start',
  primary: false,
  danger: false,
}

export default IconButton
