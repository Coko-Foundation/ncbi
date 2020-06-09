/* eslint-disable sort-keys */
/* eslint-disable react/prop-types */
import React, { useState, useEffect } from 'react'
import PropTypes from 'prop-types'
import styled from 'styled-components'
import { override, th } from '@pubsweet/ui-toolkit'

const Root = styled.div`
  display: flex;
  padding: 10px;
  ${override('ui.Toggle')};
`

const ToggleUI = styled.div`
  color: #171717;
  width: 37.71px;
  height: 6.08px;
  border-radius: 10px;
  background: #e4e4e4;
  border: 1px solid #e4e4e4;
  position: relative;
  cursor: ${props => (props.disabled ? 'not-allowed' : 'pointer')};
  margin: 10px;
`

const ToggleButton = styled.div`
  position: absolute;
  top: -7px;
  right: ${props => (props.checked ? '-2px' : '50% ')};
  width: 21px;
  height: 21px;
  background: ${props => (props.checked ? '#66CC99' : '#D5D5D5')};
  border-radius: 50%;
  transition: right 0.3s;
`

const Label = styled.div`
  padding-top: 10px;
  font-family: ${th('fontInterface')};
  font-size: ${th('fontSizeBase')};
  line-height: ${th('gridUnit')};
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
const Toggle = ({
  label,
  labelChecked,
  title,
  name,
  disabled,
  value,
  onClick,
  dataTestId,
}) => {
  const [ischecked, setChecked] = useState(value || false)

  useEffect(() => {
    setChecked(value)
  }, [value])

  return (
    <Root title={title}>
      <Input name={name} type="text" value={ischecked ? 'true' : 'false'} />

      <ToggleUI
        data-test-id={dataTestId}
        checked={ischecked}
        onClick={() => {
          if (!disabled) {
            onClick(!ischecked)
            setChecked(!ischecked)
          }
        }}
        disabled={disabled}
      >
        <ToggleButton checked={ischecked} />
      </ToggleUI>
      {labelChecked && ischecked ? (
        <>
          <Label data-test-id={`${dataTestId}-label`}>{labelChecked}</Label>
        </>
      ) : (
        <>
          <Label data-test-id={`${dataTestId}-label`}>{label}</Label>
        </>
      )}
    </Root>
  )
}

Toggle.propTypes = {
  value: PropTypes.bool,
  disabled: PropTypes.bool,
  label: PropTypes.string,
  labelChecked: PropTypes.string,
  onClick: PropTypes.func,
  name: PropTypes.string,
}

Toggle.defaultProps = {
  value: false,
  disabled: false,
  label: '',
  labelChecked: '',
  name: '',
  onClick: () => {},
}

export default Toggle
