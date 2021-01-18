/* eslint-disable react/jsx-sort-props */
/* eslint-disable no-nested-ternary */
/* eslint-disable sort-keys */
/* eslint-disable react/prop-types */
import React, { useState, useEffect } from 'react'
import PropTypes from 'prop-types'
import styled from 'styled-components'
import { th } from '@pubsweet/ui-toolkit'
import { Icon } from '@pubsweet/ui'

const Root = styled.div`
  display: flex;
  padding: 10px;
`

const StyledIcon = styled(Icon)`
  padding: 2px;
`

const ToggleUI = styled.div`
  background: ${props => (props.disabled ? '#E0E0E0' : '#bdbdbd')};
  border: 1px solid ${props => (props.disabled ? '#E0E0E0' : '#bdbdbd')};
  border-radius: 10px;
  color: #171717;
  cursor: ${props => (props.disabled ? 'not-allowed' : 'pointer')};
  height: 6.08px;
  margin: 10px;
  position: relative;
  width: 37.71px;
`

const ToggleButton = styled.div`
  align-content: center;
  align-items: center;
  background: ${props => (props.checked ? th('colorPrimary') : '#D5D5D5')};
  border-radius: 50%;
  display: flex;
  height: 24px;
  justify-content: center;
  position: absolute;
  right: ${props => (props.checked ? '-2px' : '50% ')};
  top: -9px;
  transition: right 0.3s;
  width: 24px;
`

const Label = styled.div`
  font-family: ${th('fontInterface')};
  font-size: ${th('fontSizeBase')};
  line-height: calc(${th('gridUnit')}*2);
  padding-top: 10px;
`

const Input = styled.input`
  display: none;
  visibility: hidden;
  width: 1px;
`

const LockIcon = styled(Icon)`
  cursor: pointer;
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
  locked,
  value,
  onClick,
  dataTestId,
}) => {
  const [ischecked, setChecked] = useState(value || false)
  const [isLocked, setLocked] = useState(locked)

  useEffect(() => {
    setChecked(value)
  }, [value, isLocked])

  let lock

  if (typeof isLocked !== 'undefined') {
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
    <Root title={title}>
      <Input name={name} type="text" value={ischecked ? 'true' : 'false'} />
      <ToggleUI
        checked={ischecked}
        data-test-id={dataTestId}
        disabled={disabled || isLocked}
        onClick={() => {
          if (!(disabled || isLocked)) {
            onClick(!ischecked)
            setChecked(!ischecked)
          }
        }}
      >
        <ToggleButton checked={ischecked} disabled={disabled}>
          {!disabled ? (
            ischecked ? (
              <StyledIcon color="#fff" size="5/2">
                check
              </StyledIcon>
            ) : (
              <StyledIcon color={th('colorPrimary')} size="5/2">
                x
              </StyledIcon>
            )
          ) : (
            ''
          )}
        </ToggleButton>
      </ToggleUI>
      {lock}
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
