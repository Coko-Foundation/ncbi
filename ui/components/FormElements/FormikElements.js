/* eslint-disable react/prop-types */
import React, { useMemo } from 'react'
import styled, { css } from 'styled-components'
import { ErrorMessage } from 'formik'

import { TextField, TextArea } from '@pubsweet/ui'
import { fadeIn, th } from '@pubsweet/ui-toolkit'

import {
  Checkbox,
  Label,
  Radio,
  Select,
  Toggle,
  NumberInput,
  DateInput,
} from '../common'

import Editor from '../wax/Editor'

// #region styled

export const Error = styled.div.attrs(props => ({ role: 'alert' }))`
  animation: ${fadeIn} 0.2s;
  color: ${th('colorError')};
  font-size: ${th('fontSizeBaseSmall')};
  line-height: ${th('lineHeightBaseSmall')};
  margin-top: 4px;
  text-align: left;
`

const Wrapper = styled.div`
  display: flex;
  flex-direction: ${props => (props.inline ? 'row' : 'column')};
  justify-content: start;
  ${props =>
    props.inline &&
    css`
      justify-content: space-between;
    `};
  width: 100%;
`

const FieldWithError = styled.div`
  display: flex;
  flex-direction: column;
  padding: 0;
  width: 100%;
`

const EditorWrapper = styled.div`
  /* wax toolbar */
  > div:nth-child(2) > div:first-child {
    z-index: 0;
  }

  div[contenteditable] {
    line-height: ${th('lineHeightBase')};
  }
`

// #endregion styled

const showError = (name, form) =>
  form.errors[name] && (form.submitCount > 0 || form.touched[name])

export const TextFieldComponent = ({
  description,
  field,
  form,
  label,
  ...props
}) => {
  const { className, inline, value, required, type } = props
  const { handleBlur, handleChange } = form
  const { name } = { ...field }

  const showThisError = showError(name, form)

  const validationStatus = () => {
    if (showThisError) return 'error'
    return 'default'
  }

  return (
    <Wrapper className={className} inline={inline}>
      {label && (
        <Label
          description={description}
          htmlFor={name}
          required={required}
          value={label}
        />
      )}

      <TextField
        name={name}
        onBlur={handleBlur}
        onChange={handleChange}
        type={type}
        validationStatus={validationStatus()}
        value={value}
        {...props}
        {...field}
      />

      <ErrorMessage component={Error} name={name} />
    </Wrapper>
  )
}

export const SelectComponent = ({
  field: { name, value },
  form,
  multiple,
  onChange,
  options,
  ...rest
}) => {
  const { setFieldValue } = form

  const handleChange = selected => {
    if (selected) {
      setFieldValue(
        name,
        multiple ? selected.map(select => select.value) : selected.value,
      )
    } else {
      setFieldValue(name, null)
    }

    if (onChange) {
      onChange(selected)
    }
  }

  const hasError = showError(name, form)

  const selectValue = multiple
    ? options?.filter(option => (value || []).includes(option.value))
    : options?.filter(option => option.value === value)

  return (
    <Wrapper>
      <Select
        hasError={hasError}
        multiple={multiple}
        name={name}
        onChange={handleChange}
        options={options}
        value={selectValue}
        {...rest}
      />

      <ErrorMessage component={Error} name={name} />
    </Wrapper>
  )
}

export const ToggleComponent = ({
  className,
  field,
  form: { setFieldValue, setFieldTouched },
  onClick,
  ...rest
}) => (
  <Wrapper>
    <Toggle
      checked={field.value}
      className={className}
      name={field.name}
      {...field}
      onClick={value => {
        setFieldTouched(field.name)
        setFieldValue(field.name, !field.value)

        if (onClick) {
          onClick(!field.value)
        }
      }}
      {...rest}
    />
  </Wrapper>
)

export const CheckBoxComponent = ({
  field,
  checked,
  disabled,
  onClick,
  label,
}) => {
  return (
    <Checkbox
      checked={checked}
      disabled={disabled}
      label={label}
      name={field.name}
      onClick={onClick}
      value={checked}
    />
  )
}

export const TextAreaFieldComponent = ({ field, form, ...props }) => {
  const { className, inline, label, value, required } = props
  const { name } = { ...field }

  const showThisError = showError(name, form)

  const validationStatus = () => {
    if (showThisError) return 'error'
    return 'default'
  }

  return (
    <Wrapper className={className} inline={inline}>
      {label && <Label htmlFor={name} required={required} value={label} />}

      <FieldWithError>
        <TextArea
          validationStatus={validationStatus()}
          value={value}
          {...props}
          {...field}
        />

        <ErrorMessage component={Error} name={name} />
      </FieldWithError>
    </Wrapper>
  )
}

export const DateInputComponent = props => {
  const { field, form, ...rest } = props

  const { name, value } = field
  const { setFieldValue } = form

  const handleChange = v => {
    setFieldValue(name, v)
  }

  return (
    <DateInput name={name} onChange={handleChange} value={value} {...rest} />
  )
}

export const NumberInputComponent = props => {
  const { field, form, ...rest } = props

  const { name, value } = field
  const { handleBlur, setFieldValue } = form

  const handleChange = v => {
    setFieldValue(name, v)
  }

  return (
    <NumberInput
      name={name}
      onBlur={handleBlur}
      onChange={handleChange}
      value={value}
      {...rest}
    />
  )
}

export const RadioComponent = props => {
  const { field, form, onChange, ...rest } = props
  const { name, value } = field
  const { setFieldTouched, setFieldValue } = form

  const handleBlur = () => {
    setFieldTouched(name)
  }

  const handleChange = v => {
    setFieldValue(name, v)
    onChange && onChange(v)
  }

  return (
    <div>
      <Radio
        name={name}
        onBlur={handleBlur}
        onChange={handleChange}
        value={value}
        {...rest}
      />

      <ErrorMessage component={Error} name={name} />
    </div>
  )
}

export const EditorComponent = props => {
  const { field, form, label, required, ...rest } = props
  const { name, value } = props
  const { setFieldValue } = form

  const Wax = useMemo(
    () => (
      <Editor
        inline
        name={name}
        onChange={data => setFieldValue(name, data)}
        value={value}
        {...rest}
      />
    ),
    [],
  )

  return (
    <EditorWrapper>
      <Label required={required} value={label} />
      {Wax}
      <ErrorMessage component={Error} name={name} />
    </EditorWrapper>
  )
}
