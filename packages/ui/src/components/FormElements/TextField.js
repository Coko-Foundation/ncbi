/* eslint-disable react/prop-types */

import React from 'react'
import styled, { css } from 'styled-components'
import { get, omit } from 'lodash'

import { TextField as UiTextField } from '@pubsweet/ui'
import { fadeIn, th } from '@pubsweet/ui-toolkit'

const readOnly = css`
  background: ${th('colorBackgroundHue')};
  cursor: not-allowed;
`

const StyledTextField = styled(UiTextField)`
  line-height: ${th('lineHeightBase')};
  margin-bottom: calc(${th('gridUnit')} * 2);
  width: 100%;

  input {
    height: calc(${th('gridUnit')} * 4);
    ${props => props.readOnly && readOnly};
    color: ${th('fontColor')};
    border: 1px solid #aeb0b5;
    border-radius: 2px;
    border-color: ${props => (props.hasError ? '#e31c3d' : '#aeb0b5')};
  }
  > label {
    text-align: start;
    font-size: 12pt;
    color: ${th('fontColor')};
    margin-bottom: 4px;
  }
`

const Error = styled.div.attrs(props => ({
  role: 'alert',
}))`
  animation: ${fadeIn} 0.2s;
  color: ${th('colorError')};
  line-height: ${th('lineHeightBaseSmall')};
  text-align: left;
  margin-top: -12px;
  margin-bottom: 18px;
  color: #e31c3d;
`

// TO DO -- extract Labels from TextField
const Label = styled.label`
  /* font-size: 12pt;
  color: #212121;
  font-style: normal;
  line-height: ${th('lineHeightBaseSmall')};
  padding: 10px 10px 0 0; */
`

const Wrapper = styled.div`
  display: flex;

  ${props =>
    props.inline &&
    css`
      /* width: 600px; */
      justify-content: space-between;
    `};
`

const Field = ({
  error,
  handleBlur,
  handleChange,
  hideErrorMessage,
  inline,
  label,
  name,
  required,
  touched,
  value,
  ...props
}) => {
  const touchedThis = get(touched, name)

  const showError = () => {
    if (!error) return false
    console.log(touchedThis, error)
    if (touchedThis) return true
    return false
  }

  const validationStatus = () => {
    if (showError()) return 'error'
    return 'default'
  }

  const fieldLabel = label && `${label}${required ? ' *' : ''}`

  return (
    <FieldWithError>
      <StyledTextField
        hasError={showError() && !hideErrorMessage}
        label={inline ? null : fieldLabel}
        name={name}
        onBlur={handleBlur}
        onChange={handleChange}
        validationStatus={validationStatus()}
        value={value}
        {...props}
      />
      {showError() && !hideErrorMessage && <Error>{error}</Error>}
    </FieldWithError>
  )
}

const FieldWithError = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
`

const TextField = props => {
  const { className, inline, label } = props
  const passProps = omit(props, ['data'])

  return (
    <Wrapper className={className} inline={inline}>
      {inline && <Label>{label}</Label>}
      <Field {...passProps} />
    </Wrapper>
  )
}

export default TextField
