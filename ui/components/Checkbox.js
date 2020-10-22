/* eslint-disable no-nested-ternary */
/* eslint-disable sort-keys */
/* eslint-disable react/prop-types */
import React, { useState, useEffect } from 'react'
import PropTypes from 'prop-types'
import styled from 'styled-components'
import { override, th } from '@pubsweet/ui-toolkit'
import { Icon } from '@pubsweet/ui'

const Root = styled.div`
  display: flex;
  ${override('ui.Checkbox')};
`

const CheckBox = styled.span`
  content: '';
  display: inline-block;
  vertical-align: middle;
  width: 14px;
  height: 14px;
  margin-right: 4px;
  margin-top: -2px;
  background: transparent;
  color: ${props => (props.disabled ? '#BDBDBD' : th('colorText'))};
  border: 1px solid ${props => (props.disabled ? '#BDBDBD' : th('colorText'))};
  border-radius: 2px;
`

const Label = styled.div`
  font-family: ${th('fontInterface')};
  color: ${props => (props.disabled ? '#BDBDBD' : th('colorText'))};
  font-size: ${th('fontSizeBase')};
  line-height: ${th('gridUnit')};
  &:hover {
    color: ${props => (props.disabled ? '#BDBDBD' : th('colorPrimary'))};
    cursor: ${props => (props.disabled ? 'not-allowed' : 'pointer')};
    > span {
      box-shadow: ${props => (props.disabled ? 'none' : '0 0 1px #205493')};
      border-color: ${props =>
        props.disabled ? '#BDBDBD' : th('colorPrimary')};
      color: ${props => (props.disabled ? '#BDBDBD' : th('colorText'))};
    }
  }
`
const StyledIcon = styled(Icon)`
  padding: 0px;
`

const Input = styled.input`
  visibility: hidden;
  width: 1px;
  position: absolute;
`

/**
 * A component that can acts as switch input  .
 * Often useful in forms, but not limited to them.
 */
const Checkbox = ({ label, name, disabled, value, onClick, dataTestId }) => {
  const [ischecked, setChecked] = useState(value || false)

  useEffect(() => {
    setChecked(value)
  }, [value])

  return (
    <Root>
      <Input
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
          }
        }}
      >
        <CheckBox disabled={disabled}>
          {ischecked && (
            <StyledIcon
              color={disabled ? '#BDBDBD' : th('colorText')}
              size="2"
              style={{ 'max-width': '14px' }}
            >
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
