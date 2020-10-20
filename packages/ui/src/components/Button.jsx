/* eslint-disable no-nested-ternary */
import React from 'react'
import PropTypes from 'prop-types'
import styled from 'styled-components'
import { Button as UIButton, Icon as UIIcon } from '@pubsweet/ui'
import { override, th } from '@pubsweet/ui-toolkit'

const Icon = styled(UIIcon)`
  width: 25px;
  ${override('ui.Button.Icon')}
`

const StyledButtonIcon = styled(UIButton)`
  border-color: ${props =>
    props.primary ? th('colorSecondary') : th('colorPrimary')};
  border-style: ${th('borderStyle')};
  border-width: ${th('borderWidth')};
  font-family: ${th('fontInterface')};
  font-size: ${th('fontSizeBase')};
  height: calc(${th('gridUnit')} * 6);
  line-height: calc(${th('gridUnit')} * 4);
  min-width: calc(${th('gridUnit')} * 6);
  text-transform: none;
  /* padding-top: ${props => (props.size === 'small' ? '4px' : '8px')};
  padding-bottom: ${props => (props.size === 'small' ? '4px' : '8px')}; */
  display: flex;
  text-align: center;
  align-content: center;

  &:hover {
    border-style: ${th('borderStyle')};
    border-width: ${th('borderWidth')};
  }
`
const StyledButton = styled(UIButton)`
  background: ${props =>
    props.disabled
      ? '#BDBDBD'
      : props.secondary
      ? th('colorSecondary')
      : props.danger
      ? th('colorError')
      : th('colorPrimary')};
  border: ${th('borderWidth')} ${th('borderStyle')};
  border-color: ${props =>
    props.disabled
      ? th('colorGreyDark')
      : props.secondary
      ? th('colorSecondary')
      : props.danger
      ? th('colorError')
      : th('colorPrimary')};
  border-radius: 2px;
  padding: 0 ${th('gridUnit')};
  font-family: ${th('fontInterface')};
  font-size: ${th('fontSizeBase')};
  color: ${th('colorWhite')};
  text-transform: none;
  text-decoration: none;
  min-height: calc(${th('gridUnit')} * 4);
  line-height: 100%;
  min-width: calc(${th('gridUnit')} * 6);
  text-align: center;
  display: flex;
  align-content: center;
  align-items: center;

  &:hover {
    cursor: ${props => (props.disabled ? 'not-allowed' : 'pointer')};
    opacity: ${props => (props.disabled ? 1 : 0.9)};
    background: ${props =>
      props.disabled
        ? '#BDBDBD'
        : props.secondary
        ? th('colorSecondary')
        : props.danger
        ? th('colorError')
        : th('colorPrimary')} !important;
    border-style: ${th('borderStyle')};
    border-width: ${th('borderWidth')};
    border-radius: 2px;
  }
`

/**
 * A component that can display a Button
 */

// eslint-disable-next-line react/prop-types
const Button = ({ children, icon, iconPosition, ...props }) =>
  children == null && icon !== null ? (
    <StyledButtonIcon {...props}>
      <Icon
        color={props.primary ? th('colorTextReverse') : th('colorPrimary')}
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
          color={props.primary ? th('colorTextReverse') : th('colorPrimary')}
          data-testid="leftIconButton"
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

Button.propTypes = {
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
}

Button.defaultProps = {
  children: null,
  'data-test-id': 'button',
  icon: null,
  iconPosition: 'start',
  primary: false,
}

export default Button
