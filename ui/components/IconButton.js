/* eslint-disable no-nested-ternary */
import React from 'react'
import PropTypes from 'prop-types'
import styled from 'styled-components'
import { Button, Icon as UIIcon } from '@pubsweet/ui'
import { override, th } from '@pubsweet/ui-toolkit'

const Icon = styled(UIIcon)`
  width: 20px;
  margin: ${props =>
    props.marginRight
      ? '0 4px 0 0'
      : props.marginLeft
      ? '0 0 0 4px'
      : '0 auto'};
  padding: 0 !important;
  ${override('ui.Button.Icon')};
`

const StyledButton = styled(Button)`
  background: ${props =>
    props.outlined
      ? 'transparent'
      : props.disabled
      ? '#BDBDBD'
      : props.secondary
      ? '#5792D8'
      : props.danger
      ? th('colorError')
      : th('colorPrimary')};
  border: ${th('borderWidth')} ${th('borderStyle')};
  border-color: ${props =>
    props.disabled
      ? th('colorGreyDark')
      : props.secondary
      ? '#5792D8'
      : props.danger
      ? th('colorError')
      : th('colorPrimary')};
  border-radius: 2px;
  padding: 0 ${th('gridUnit')};
  font-family: ${th('fontInterface')};
  font-size: ${th('fontSizeBase')};
  color: ${props =>
    props.outlined
      ? props.disabled
        ? '#BDBDBD'
        : th('colorPrimary')
      : '#ffffff'} !important;
  text-transform: none;
  text-decoration: none;
  height: calc(${th('gridUnit')} * ${props => props.heightSize});
  line-height: 100%;
  min-width: calc(${th('gridUnit')} * ${props => props.widthSize});
  text-align: center;
  display: flex;
  align-content: center;
  align-items: center;

  &:hover,
  &:active,
  &:focus {
    background: ${props =>
      props.outlined
        ? 'transparent'
        : props.disabled
        ? '#BDBDBD'
        : props.secondary
        ? '#5792D8'
        : props.danger
        ? th('colorError')
        : th('colorPrimary')} !important;
    border-color: ${props =>
      props.disabled
        ? th('colorGreyDark')
        : props.secondary
        ? '#5792D8'
        : props.danger
        ? th('colorError')
        : th('colorPrimary')};
    border-style: ${th('borderStyle')};
    border-width: ${th('borderWidth')};
    border-radius: 2px;
  }
  &:hover {
    cursor: ${props => (props.disabled ? 'not-allowed' : 'pointer')};
    opacity: ${props => !props.disabled && 0.9};
    outline: none;
    border-radius: 2px;
  }

  &:disabled {
    cursor: not-allowed;
  }
`

/**
 * A component that can display a Button
 */

const IconButton = ({ children, icon, iconPosition, ...props }) =>
  children == null && icon !== null ? (
    <StyledButton heightSize={4} widthSize={4} {...props}>
      <Icon
        color={
          props.outlined
            ? props.disabled
              ? '#BDBDBD'
              : props.danger
              ? th('colorError')
              : th('colorPrimary')
            : '#ffffff'
        }
        data-testid="iconButton"
        primary={props.primary}
      >
        {icon}{' '}
      </Icon>
    </StyledButton>
  ) : (
    <StyledButton
      heightSize={4}
      widthSize={6}
      {...props}
      data-test-id="iconButton"
    >
      {icon && iconPosition === 'start' && (
        <Icon
          color={
            props.outlined
              ? props.disabled
                ? '#BDBDBD'
                : th('colorPrimary')
              : '#ffffff'
          }
          data-testid="leftIconButton"
          marginRight
          primary={props.primary}
        >
          {icon}{' '}
        </Icon>
      )}
      <span>{children}</span>
      {icon && iconPosition === 'end' && (
        <Icon
          color={
            props.outlined
              ? props.disabled
                ? '#BDBDBD'
                : th('colorPrimary')
              : '#ffffff'
          }
          data-testid="rightIconButton"
          marginLeft
        >
          {icon}{' '}
        </Icon>
      )}
    </StyledButton>
  )

IconButton.propTypes = {
  /** The contents of the button (text, icon etc.) */
  children: PropTypes.node,
  /** Makes button of a danger type */
  danger: PropTypes.bool,
  /** ID to be used in test selectors */
  'data-test-id': PropTypes.string,
  /** Makes button disabled */
  disabled: PropTypes.bool,
  /** Icon name (An icon name, from the Feather icon set.) */
  icon: PropTypes.string,
  /** Icon Position (Defines the position of the icon (if is is at the start of the button , or at the end)) */
  iconPosition: PropTypes.oneOf(['start', 'end']),
  /** Makes button a outlined */
  outlined: PropTypes.bool,
  /** Makes button a primary button */
  primary: PropTypes.bool,
}

IconButton.defaultProps = {
  children: null,
  danger: false,
  'data-test-id': 'button',
  disabled: false,
  icon: null,
  iconPosition: 'start',
  outlined: false,
  primary: false,
}

export default IconButton
