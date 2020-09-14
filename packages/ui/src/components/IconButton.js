/* eslint-disable no-nested-ternary */
import React from 'react'
import PropTypes from 'prop-types'
import styled from 'styled-components'
import { Button as UIButton, Icon as UIIcon } from '@pubsweet/ui'
import { override, th } from '@pubsweet/ui-toolkit'

const Icon = styled(UIIcon)`
  width: 20px;
  margin: 0 auto;
  padding: ${props => (props.paddingRight ? '0 4px' : 0)};
  ${override('ui.Button.Icon')};
`

const StyledButtonIcon = styled(UIButton)`
  border-color: ${props =>
    props.primary
      ? th('colorSecondary')
      : props.danger
      ? '#E31C3D'
      : th('colorPrimary')};
  border-style: ${th('borderStyle')};
  border-width: ${th('borderWidth')};
  border-radius: 2px;
  font-family: ${th('fontDefault')};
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
      props.primary
        ? th('colorSecondary')
        : props.danger
        ? '#B40422'
        : th('colorPrimary')};
    border-style: ${th('borderStyle')};
    border-width: ${th('borderWidth')};
  }
  &:hover {
    cursor: pointer;
  }
`
const StyledButton = styled(UIButton)`
  border-color: ${props =>
    props.primary ? th('colorSecondary') : th('primaryColor')};
  border-style: ${th('borderStyle')};
  border-width: ${th('borderWidth')};
  border-radius: 2px;
  padding: 0 ${th('gridUnit')};
  font-family: ${th('fontDefault')};
  font-size: ${th('fontSizeBase')};
  /* font-weight: 600; */
  color: ${th('primaryColor')};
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
    border-style: ${th('borderStyle')};
    border-width: ${th('borderWidth')};
  }
  &:hover {
    cursor: pointer;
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
        color={
          props.primary
            ? th('colorTextReverse')
            : props.danger
            ? '#e31c3d'
            : th('colorPrimary')
        }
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
          color={
            props.primary
              ? th('colorTextReverse')
              : props.danger
              ? '#E31C3D'
              : th('colorPrimary')
          }
          data-testid="leftIconButton"
          paddingRight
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
          color={props.primary ? th('colorTextReverse') : th('colorPrimary')}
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
