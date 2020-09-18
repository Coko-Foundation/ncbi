/* eslint-disable react/prop-types */
import React from 'react'
import { TextField, Checkbox, Select, TextArea } from '@pubsweet/ui'
import { Toggle } from './../'

export const TextFieldComponent = ({ field, ...props }) => (
  <TextField {...field} {...props} />
)
export const SelectComponent = ({
  field,
  form: { setFieldValue },
  team,
  ...props
}) => (
  <Select
    className={props.className || 'select-test'}
    menuPortalTarget={props.menuPortalTarget || document.body}
    multiple={props.multiple}
    onChange={selected => {
      if (selected) {
        setFieldValue(field.name, selected.value)
      } else {
        setFieldValue(field.name, null)
      }
      if (props.onChange) {
        props.onChange(selected)
      }
    }}
    options={props.options}
    value={props.options.filter(option => option.value === field.value)}
  />
)

export const ToggleComponent = ({
  field,
  form: { setFieldValue },
  onClick,
  ...props
}) => (
  <Toggle
    field={field}
    label={props.label}
    name={field.name}
    onClick={value => {
      setFieldValue(field.name, !field.value)
      if (onClick) {
        onClick(!field.value)
      }
    }}
    value={field.value}
    {...props}
  />
)

export const CheckBoxComponent = ({
  field,
  form: { setFieldValue },
  ...props
}) => (
  <Checkbox
    checked={field.value}
    label={props.label}
    name={field.name}
    onChange={() => {
      if (!props.disabled) {
        setFieldValue(field.name, !field.value)
      }
    }}
  />
)

export const TextAreaFieldComponent = ({ field, form, ...props }) => (
  <TextArea {...field} {...props} />
)
