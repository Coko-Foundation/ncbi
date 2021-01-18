/* stylelint-disable declaration-no-important */
import React from 'react'
import PropTypes from 'prop-types'
import styled from 'styled-components'
import { Button, Icon as UIIcon } from '@pubsweet/ui'
import { override, th } from '@pubsweet/ui-toolkit'

const Icon = styled(UIIcon)`
  margin: ${props => props.iconMargin};
  ${override('ui.Button.Icon')};
  padding: 0 !important;
  width: 20px;
`

const StyledButton = styled(Button)`
  align-content: center;
  align-items: center;
  background: ${props => props.background};
  border: ${th('borderWidth')} ${th('borderStyle')};
  border-color: ${props => props.borderColor};
  border-radius: 2px;
  color: ${props => props.buttonColor} !important;
  display: flex;
  font-family: ${th('fontInterface')};
  font-size: ${th('fontSizeBase')};
  height: calc(${th('gridUnit')} * ${props => props.heightSize});
  line-height: 100%;
  min-width: calc(${th('gridUnit')} * ${props => props.widthSize});
  padding: 0 ${th('gridUnit')};
  text-align: center;
  text-decoration: none;
  text-transform: none;

  &:hover,
  &:active,
  &:focus {
    background: ${props => props.background} !important;
    border-color: ${props => props.borderColor};
    border-radius: 2px;
    border-style: ${th('borderStyle')};
    border-width: ${th('borderWidth')};
  }

  &:hover {
    border-radius: 2px;
    cursor: ${props => (props.disabled ? 'not-allowed' : 'pointer')};
    opacity: ${props => !props.disabled && 0.9};
    outline: none;
  }

  &:disabled {
    cursor: not-allowed;
  }
`

/**
 * A component that can display a Button
 */

const IconButton = ({ children, icon, ...props }) => {
  const {
    iconPosition,
    primary,
    outlined,
    disabled,
    danger,
    secondary,
    onClick,
    heightSize = 4,
  } = {
    ...props,
  }

  let background = ''
  let borderColor = ''
  let buttonColor = ''
  let buttonIconColor = ''
  let iconMargin = ''
  let iconColor = ''

  // Button background
  if (outlined) {
    background = 'transparent'
  } else if (disabled) {
    background = '#BDBDBD'
  } else if (secondary) {
    background = '#5792D8'
  } else if (danger) {
    background = th('colorError')
  } else {
    background = th('colorPrimary')
  }

  // Button borderColor
  if (disabled) {
    borderColor = th('colorGreyDark')
  } else if (secondary) {
    borderColor = '#5792D8'
  } else if (danger) {
    borderColor = th('colorError')
  } else {
    borderColor = th('colorPrimary')
  }

  // Button color
  if (outlined) {
    if (disabled) {
      buttonColor = '#BDBDBD'
    } else {
      buttonColor = th('colorPrimary')
    }
    if (danger) {
      buttonColor = th('colorError')
    }
  } else {
    buttonColor = '#ffffff'
  }

  // Button Icon Color
  if (outlined) {
    if (disabled) {
      buttonIconColor = '#BDBDBD'
    } else {
      buttonIconColor = th('colorPrimary')
    }
    if (danger) {
      buttonIconColor = th('colorError')
    }
  } else {
    buttonIconColor = '#ffffff'
  }

  // Icon margin
  if (iconPosition === 'start') {
    iconMargin = '0 4px 0 0'
  } else if (iconPosition === 'end') {
    iconMargin = '0 0 0 4px'
  } else {
    iconMargin = '0 auto'
  }

  // Icon color
  if (outlined) {
    if (disabled) {
      iconColor = '#BDBDBD'
    } else if (danger) {
      iconColor = th('colorError')
    } else {
      iconColor = th('colorPrimary')
    }
  } else {
    iconColor = '#ffffff'
  }

  return children == null && icon !== null ? (
    <StyledButton
      background={background}
      borderColor={borderColor}
      buttonColor={buttonColor}
      disabled={disabled}
      heightSize={heightSize}
      onClick={onClick}
      widthSize={4}
    >
      <Icon color={iconColor} data-testid="iconButton" primary={primary}>
        {icon}{' '}
      </Icon>
    </StyledButton>
  ) : (
    <StyledButton
      background={background}
      borderColor={borderColor}
      buttonColor={buttonColor}
      data-test-id="iconButton"
      disabled={disabled}
      heightSize={heightSize}
      onClick={onClick}
      widthSize={6}
    >
      {icon && iconPosition === 'start' && (
        <Icon
          color={buttonIconColor}
          data-testid="leftIconButton"
          iconMargin={iconMargin}
          primary={primary}
        >
          {icon}{' '}
        </Icon>
      )}
      <span>{children}</span>
      {icon && iconPosition === 'end' && (
        <Icon
          color={buttonIconColor}
          data-testid="rightIconButton"
          iconMargin={iconMargin}
        >
          {icon}{' '}
        </Icon>
      )}
    </StyledButton>
  )
}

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
