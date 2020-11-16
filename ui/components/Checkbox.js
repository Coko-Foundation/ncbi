/* eslint-disable no-nested-ternary */
/* eslint-disable react/prop-types */
import React, { useState, useEffect } from 'react'
import PropTypes from 'prop-types'
import styled from 'styled-components'
import { override, th } from '@pubsweet/ui-toolkit'
import { Icon } from '@pubsweet/ui'

const Root = styled.div`
  align-content: center;
  align-items: center;
  display: flex;
  ${override('ui.Checkbox')};
`

const CheckBox = styled.span`
  align-content: center;
  align-items: center;
  background: transparent;
  border: 1px solid ${props => (props.disabled ? '#BDBDBD' : th('colorText'))};
  border-radius: 2px;
  color: ${props => (props.disabled ? '#BDBDBD' : th('colorText'))};
  content: '';
  display: inline-block;
  display: flex;
  height: 20px;
  justify-content: center;
  margin: calc(${th('gridUnit')} / 2);
  width: 20px;
`

const Label = styled.div`
  align-items: center;
  color: ${props => (props.disabled ? '#BDBDBD' : th('colorText'))};
  display: flex;
  font-family: ${th('fontInterface')};
  font-size: ${th('fontSizeBase')};
  line-height: ${th('gridUnit')};

  &:hover {
    color: ${props => (props.disabled ? '#BDBDBD' : th('colorPrimary'))};
    cursor: ${props => (props.disabled ? 'not-allowed' : 'pointer')};

    > span {
      border-color: ${props =>
        props.disabled ? '#BDBDBD' : th('colorPrimary')};
      box-shadow: ${props => (props.disabled ? 'none' : '0 0 1px #205493')};
      color: ${props => (props.disabled ? '#BDBDBD' : th('colorText'))};
    }
  }
`
const StyledIcon = styled(Icon)`
  padding: 0px;
`

const Input = styled.input`
  position: absolute;
  visibility: hidden;
  width: 1px;
`

/**
 * A component that can acts as switch input  .
 * Often useful in forms, but not limited to them.
 */
const Checkbox = ({
  label,
  name,
  disabled,
  value,
  onClick,
  dataTestId,
  onChange,
  checked,
}) => {
  const [ischecked, setChecked] = useState(checked || value || false)
  useEffect(() => {
    setChecked(value || false)
  }, [value])

  useEffect(() => {
    setChecked(checked || false)
  }, [checked])

  return (
    <Root>
      <Input
        checked={checked}
        disabled={disabled}
        name={name}
        type="checkbox"
        value={ischecked ? 'true' : 'false'}
      />
      <Label
        data-test-id={`${dataTestId}-label`}
        disabled={disabled}
        onClick={() => {
          if (!disabled) {
            onClick(!ischecked)
            setChecked(!ischecked)
            onChange(!ischecked)
          }
        }}
      >
        <CheckBox checked={checked} disabled={disabled}>
          {ischecked && (
            <StyledIcon color={disabled ? '#BDBDBD' : th('colorText')} size="2">
              check
            </StyledIcon>
          )}
        </CheckBox>
        {label}
      </Label>
    </Root>
  )
}

Checkbox.propTypes = {
  value: PropTypes.bool,
  disabled: PropTypes.bool,
  label: PropTypes.string,
  onClick: PropTypes.func,
  name: PropTypes.string,
}

Checkbox.defaultProps = {
  value: false,
  disabled: false,
  label: '',
  name: '',
  onClick: () => {},
}

export default Checkbox
