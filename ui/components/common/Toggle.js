import React, { useState } from 'react'
import PropTypes from 'prop-types'
import styled from 'styled-components'
import { th, grid } from '@pubsweet/ui-toolkit'
import { Icon } from '@pubsweet/ui'

const Wrapper = styled.div`
  align-items: center;
  display: inline-flex;
  height: 36px;
  justify-content: flex-start;
`

const ToggleUI = styled.div`
  background: ${props =>
    props.disabled ? th('colorTextPlaceholder') : th('colorDisabled')};
  border: 1px solid
    ${props =>
      props.disabled ? th('colorTextPlaceholder') : th('colorDisabled')};
  border-radius: 10px;
  cursor: ${props => (props.disabled ? 'not-allowed' : 'pointer')};
  height: 6px;
  margin-left: ${props => (props.labelPosition === 'left' ? 'auto' : 0)};
  min-width: ${grid(5)};
  position: relative;
  width: ${grid(5)};
`

const ToggleButton = styled.div`
  align-items: center;
  background: ${props => (props.checked ? th('colorPrimary') : '#D5D5D5')};
  border-radius: 50%;
  display: inline-flex;
  height: ${grid(3)};
  justify-content: center;
  position: relative;
  right: ${props => (props.checked ? '-16px' : '1px')};
  top: -10px;
  transition: right 0.3s;
  width: ${grid(3)};
`

const Label = styled.div`
  font-family: ${th('fontInterface')};
  font-size: ${th('fontSizeBase')};
  line-height: ${grid(2)};
  margin-left: ${grid(1)};
  margin-right: ${grid(1)};
`

const Input = styled.input`
  display: none;
`

const StyledIcon = styled(Icon)`
  padding: 0;
`

const LockIcon = styled(Icon)`
  cursor: pointer;
  margin-left: ${grid(1)};
`

/**
 * A component that can acts as switch input  .
 * Often useful in forms, but not limited to them.
 */
const Toggle = ({
  className,
  label,
  labelChecked,
  labelPosition,
  name,
  disabled,
  checked,
  onClick,
  locked,
  dataTestId,
}) => {
  const [isLocked, setLocked] = useState(locked)

  let lock

  if (locked !== null) {
    lock = (
      <LockIcon
        color={isLocked ? 'black' : '#3d4446'}
        onClick={() => {
          setLocked(!isLocked)
        }}
        size="2"
        title="Only System Admins can change this setting."
      >
        {isLocked ? 'lock' : 'unlock'}
      </LockIcon>
    )
  }

  return (
    <Wrapper className={className}>
      {labelPosition === 'left' && (
        <Label data-test-id={`${dataTestId}-label`}>
          {labelChecked && checked ? labelChecked : label}
        </Label>
      )}
      <Input name={name} type="checkbox" value={checked} />
      <ToggleUI
        checked={checked}
        data-test-id={dataTestId}
        disabled={disabled || isLocked}
        labelPosition={labelPosition}
        onClick={() => !isLocked && !disabled && onClick(!checked)}
      >
        <ToggleButton checked={checked} disabled={disabled}>
          {!disabled &&
            (checked ? (
              <StyledIcon color={th('colorBackground')} size="3">
                check
              </StyledIcon>
            ) : (
              <StyledIcon color={th('colorPrimary')} size="3">
                x
              </StyledIcon>
            ))}
        </ToggleButton>
      </ToggleUI>

      {lock}

      {labelPosition === 'right' && (
        <Label data-test-id={`${dataTestId}-label`}>
          {labelChecked && checked ? labelChecked : label}
        </Label>
      )}
    </Wrapper>
  )
}

Toggle.propTypes = {
  /** Boolean, determines if Toggle is checked */
  checked: PropTypes.bool,
  /** Data-test-id used for testing */
  dataTestId: PropTypes.string,
  /** Toggle disabled state */
  disabled: PropTypes.bool,
  /** Boolean, determines if Toggle is locked */
  locked: PropTypes.bool,
  /** Label if Toggle is unchecked */
  label: PropTypes.string,
  /** Label if Toggle is checked */
  labelChecked: PropTypes.string,
  labelPosition: PropTypes.oneOf(['left', 'right']),
  /** Toggle input name */
  name: PropTypes.string,
}

Toggle.defaultProps = {
  checked: false,
  dataTestId: null,
  disabled: false,
  locked: null,
  label: null,
  labelChecked: null,
  labelPosition: 'right',
  name: null,
}

export default Toggle
