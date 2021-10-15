import React from 'react'
import PropTypes from 'prop-types'
import styled, { css } from 'styled-components'
import { Button as UIButton, Icon as UIIcon } from '@pubsweet/ui'
import { th, grid } from '@pubsweet/ui-toolkit'

import DefaultSpinner from './Spinner'

const Spinner = styled(DefaultSpinner)`
  margin: auto 6px auto 0;

  > div {
    display: inline-flex;
    height: ${grid(3)};
    width: ${grid(3)};

    &:after {
      border-color: ${props => {
        const { outlined, status } = props
        let color = 'colorTextReverse'

        if (outlined) {
          if (status === 'primary') color = 'colorPrimary'
          if (status === 'secondary') color = 'colorSecondary'
          if (status === 'danger') color = 'colorError'
        }

        return css`
          ${th(color)} transparent
        `
      }} !important;
      border-width: 2px;
    }
  }
`

const StyledButton = styled(UIButton)`
  background: ${props => {
    const { status, outlined } = props
    if (outlined) return props.background || 'transparent'
    if (status === 'secondary') return th('colorSecondary')
    if (status === 'danger') return th('colorError')
    return th('colorPrimary')
  }};

  border: ${th('borderWidth')} ${th('borderStyle')};

  border-color: ${props => {
    const { status } = props
    if (status === 'secondary') return th('colorSecondary')
    if (status === 'danger') return th('colorError')
    return th('colorPrimary')
  }};

  border-radius: ${th('borderRadius')};

  color: ${props => {
    const { outlined, status } = props

    if (outlined) {
      if (status === 'danger') return th('colorError')
      if (status === 'secondary') return th('colorSecondary')
      return th('colorPrimary')
    }

    return th('colorTextReverse')
  }};

  cursor: pointer;
  display: inline-flex;
  justify-content: space-around;
  margin: ${grid(0.25)} ${grid(0.25)};
  min-width: auto;
  padding: ${grid(0.25)} ${grid(1.5)};
  text-decoration: none;
  text-transform: none;
  white-space: nowrap;

  &:hover,
  &:active,
  &:focus {
    background: ${props => {
      const { status, outlined } = props
      if (outlined) return props.background || 'transparent'
      if (status === 'secondary') return th('colorSecondary')
      if (status === 'danger') return th('colorError')
      return th('colorPrimary')
    }};

    border-color: ${props => {
      const { status } = props
      if (status === 'secondary') return th('colorSecondary')
      if (status === 'danger') return th('colorError')
      return th('colorPrimary')
    }};

    border-radius: 2px;
    border-style: ${th('borderStyle')};
    border-width: ${th('borderWidth')};

    color: ${props => {
      const { outlined, status } = props

      if (outlined) {
        if (status === 'danger') return th('colorError')
        return th('colorPrimary')
      }

      return th('colorTextReverse')
    }};

    opacity: ${props => !props.disabled && 0.9};
  }

  &[disabled] {
    background: ${props => {
      const { outlined } = props

      if (outlined) {
        return props.background || 'transparent'
      }

      return th('colorDisabled')
    }};
    border-color: ${th('colorDisabled')};
    color: ${props => {
      const { outlined } = props

      if (outlined) {
        return th('colorDisabled')
      }

      return th('colorTextReverse')
    }};

    &:focus,
    &:hover,
    &:active {
      background: ${props => {
        const { outlined } = props
        if (outlined) return props.background || 'transparent'
        return th('colorDisabled')
      }};
      cursor: not-allowed;
    }
  }
`

const Icon = styled(UIIcon)`
  margin: ${props => {
    const { iconPosition } = props
    if (iconPosition === 'start') return '0 4px 0 0'
    if (iconPosition === 'end') return '0 0 0 4px'
    return '0 auto'
  }};
  padding-left: 0;
`

const Button = props => {
  const {
    className,
    children,
    'data-test-id': dataTestId,

    disabled,
    icon,
    iconPosition,
    loading,
    onClick,
    outlined,
    status,

    ...rest
  } = props

  let buttonIconColor = ''

  // Button Icon Color
  if (outlined) {
    if (disabled) {
      buttonIconColor = th('colorDisabled')
    } else if (status === 'danger') {
      buttonIconColor = th('colorError')
    } else {
      buttonIconColor = th('colorPrimary')
    }
  } else {
    buttonIconColor = '#ffffff'
  }

  return (
    <StyledButton
      className={className}
      data-test-id={dataTestId}
      disabled={disabled}
      onClick={onClick}
      outlined={outlined}
      status={status}
      {...rest}
    >
      {loading && <Spinner outlined={outlined} status={status} />}

      {icon && iconPosition === 'start' && (
        <Icon
          color={buttonIconColor}
          iconPosition={children != null && iconPosition}
        >
          {icon}
        </Icon>
      )}

      {children}

      {icon && iconPosition === 'end' && (
        <Icon
          color={buttonIconColor}
          iconPosition={children != null && iconPosition}
        >
          {icon}
        </Icon>
      )}
    </StyledButton>
  )
}

Button.propTypes = {
  /** Defines button type */
  status: PropTypes.oneOf(['primary', 'secondary', 'danger']),
  /** Makes button disabled */
  disabled: PropTypes.bool,
  /** Icon name (An icon name, from the Feather icon set.) */
  icon: PropTypes.string,
  /** Icon Position (Defines the position of the icon (if is is at the start of the button , or at the end)) */
  iconPosition: PropTypes.oneOf(['start', 'end']),
  /** Indicates whether the spinner should be displayed */
  loading: PropTypes.bool,
  /** Makes button a outlined */
  outlined: PropTypes.bool,
}

Button.defaultProps = {
  status: 'secondary',
  disabled: false,
  icon: null,
  iconPosition: 'start',
  loading: false,
  outlined: false,
}

export default Button
