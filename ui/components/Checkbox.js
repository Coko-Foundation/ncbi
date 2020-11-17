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
  height: 20px;
  justify-content: center;
  margin: calc(${th('gridUnit')} / 2);
  margin-right: 4px;
  width: 20px;
`

const Label = styled.div`
  align-items: center;
  color: ${props => (props.disabled ? '#BDBDBD' : th('colorText'))};
  display: flex;
  font-family: ${th('fontInterface')};
  font-size: ${th('fontSizeBase')};
  line-height: ${th('gridUnit')};

  > span {
    display: inline-block;
    vertical-align: middle;
  }

  &:hover {
    cursor: ${props => (props.disabled ? 'not-allowed' : 'pointer')};

    > span {
      color: ${props => (props.disabled ? '#BDBDBD' : th('colorText'))};
    }

    > span:first-child {
      border-color: ${props =>
        props.disabled ? '#BDBDBD' : th('colorPrimary')};
      box-shadow: ${props => (props.disabled ? 'none' : '0 0 1px #205493')};
    }
  }
`

const StyledIcon = styled(Icon)`
  padding: 2px;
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
        <span>{label}</span>
      </Label>
    </Root>
  )
}

Checkbox.propTypes = {
  value: PropTypes.bool,
  disabled: PropTypes.bool,
  label: PropTypes.string,
  onClick: PropTypes.func,
  onChange: PropTypes.func,
  name: PropTypes.string,
  dataTestId: PropTypes.string,
  checked: PropTypes.bool,
}

Checkbox.defaultProps = {
  value: false,
  dataTestId: '',
  disabled: false,
  label: '',
  name: '',
  onClick: () => {},
  onChange: () => {},
  checked: false,
}

export default Checkbox
