/* eslint-disable react/jsx-props-no-spreading */
/* eslint-disable jsx-a11y/label-has-for */
/* eslint-disable react/prop-types */
import React from 'react'
import styled, { css } from 'styled-components'
import { ErrorMessage } from 'formik'

import { TextField, TextArea } from '@pubsweet/ui'
import Select from 'react-select'
import { fadeIn, th } from '@pubsweet/ui-toolkit'
import { get } from 'lodash'

import { Checkbox, Toggle } from '../common'

const Error = styled.div.attrs(props => ({ role: 'alert' }))`
  animation: ${fadeIn} 0.2s;
  color: ${th('colorError')};
  line-height: ${th('lineHeightBaseSmall')};
  margin-bottom: 18px;
  margin-top: -12px;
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

const Label = styled.label`
  font-weight: ${props => (props.strong ? '600' : '400')};
  line-height: 16px;
  margin-bottom: 4px;
`

export const TextFieldComponent = ({
  field,
  form: { errors, touched },
  ...props
}) => {
  const { className, inline, label, value, required, strong, type } = props
  const { name } = { ...field }

  const fieldLabel = label && `${label}${required ? ' *' : ' *'}`
  const isTouched = get(touched, name)
  const error = get(errors, name)

  const showError = () => {
    if (!error) return false
    if (isTouched) return true
    return false
  }

  const validationStatus = () => {
    if (showError()) return 'error'
    return 'default'
  }

  return (
    <Wrapper className={className} inline={inline}>
      {inline && (
        <Label htmlFor="fieldLabel" strong={strong}>
          {fieldLabel}
        </Label>
      )}
      <FieldWithError>
        <TextField
          label={inline ? null : fieldLabel}
          name={name}
          type={type}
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

const customStyles = {
  control: (provided, state) => ({
    ...provided,
    border: '1px solid #aeb0b5',
    borderRadius: '2px',
    // boxShadow: '0px 0px 4px rgba(0, 0, 0, 0.25)',
    boxShadow: 'none',
    lineHeight: th('lineHeightBase'),
    marginBottom: '16px',
    padding: 0,
    width: '100%',
    minHeight: '34px',
  }),
  dropdownIndicator: (provided, state) => ({
    ...provided,
    border: 'none',
  }),
  indicatorSeparator: (provided, state) => ({
    ...provided,
    display: 'none',
  }),
  menu: (provided, state) => ({
    ...provided,
    border: `1px solid ${th('colorBorder')}`,
    borderRadius: '2px',
    boxShadow: '0px 0px 4px rgba(0, 0, 0, 0.25)',
    boxSizing: 'border-box',
    marginTop: '6px',
  }),
  menuList: (provided, state) => ({
    ...provided,
    padding: 0,
  }),
  option: (styles, { data, isDisabled, isFocused, isSelected }) => ({
    ...styles,
    // eslint-disable-next-line no-nested-ternary
    backgroundColor: isSelected
      ? '#205493'
      : isFocused
      ? '#9CB8D9'
      : 'transparent',
    borderBottom: '1px solid #aeb0b5',
    // eslint-disable-next-line no-nested-ternary
    color: isDisabled ? '#888' : isSelected ? 'white' : `${th('colorText')}`,
    cursor: isDisabled ? 'not-allowed' : 'pointer',
    paddingLeft: '24px',
    textAlign: 'start',
  }),
}

export const SelectComponent = ({
  field: { name, value },
  form: { setFieldValue },
  menuPortalTarget,
  className,
  multiple,
  onChange,
  options,
  placeholder,
  label,
  required,
  strong,
  disabled = false,
}) => {
  const fieldLabel = label && `${label}${required ? ' *' : ' '}`

  return (
    <Wrapper>
      {fieldLabel && (
        <Label htmlFor="fieldLabel" strong={strong}>
          {fieldLabel}
        </Label>
      )}
      <FieldWithError>
        <Select
          className={className || 'select-test'}
          closeMenuOnSelect={!multiple}
          isDisabled={disabled}
          isMulti={multiple}
          menuPortalTarget={menuPortalTarget || document.body}
          name={name}
          onChange={selected => {
            if (selected) {
              setFieldValue(
                name,
                multiple
                  ? selected.map(select => select.value)
                  : selected.value,
              )
            } else {
              setFieldValue(name, null)
            }

            if (onChange) {
              onChange(selected)
            }
          }}
          options={options}
          placeholder={placeholder != null ? placeholder : 'Select...'}
          styles={customStyles}
          value={
            multiple
              ? options.filter(option => (value || []).includes(option.value))
              : options.filter(option => option.value === value)
          }
        />
        <ErrorMessage component={Error} name={name} />
      </FieldWithError>
    </Wrapper>
  )
}

export const ToggleComponent = ({
  field,
  form: { setFieldValue, setFieldTouched },
  onClick,
  label,
  labelChecked,
  locked,
  disabled,
  'data-test-id': dataTestId,
  labelPosition,
}) => (
  <Wrapper>
    <Toggle
      checked={field.value}
      data-test-id={dataTestId}
      disabled={disabled}
      label={label}
      labelChecked={labelChecked}
      labelPosition={labelPosition}
      locked={locked}
      name={field.name}
      {...field}
      onClick={value => {
        setFieldTouched(field.name)
        setFieldValue(field.name, !field.value)

        if (onClick) {
          onClick(!field.value)
        }
      }}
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

export const TextAreaFieldComponent = ({
  field,
  form: { errors, touched },
  ...props
}) => {
  const { className, inline, label, value, required } = props
  const { name } = { ...field }

  const fieldLabel = `${label}${required ? ' *' : ' *'}`

  const isTouched = get(touched, name)
  const error = get(errors, name)

  const showError = () => {
    if (!error) return false
    if (isTouched) return true
    return false
  }

  const validationStatus = () => {
    if (showError()) return 'error'
    return 'default'
  }

  return (
    <Wrapper className={className} inline={inline}>
      {inline && <Label>{fieldLabel}</Label>}
      <FieldWithError>
        <TextArea
          label={inline ? null : fieldLabel}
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
