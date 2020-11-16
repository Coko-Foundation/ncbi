import React from 'react'
import { Toggle } from '../ui/components'

export const Base = args => (
  <Toggle
    disabled={args.disabled}
    label={args.label}
    labelChecked={args.labelChecked}
  >
    Publish
  </Toggle>
)

Base.args = {
  disabled: false,
  labelChecked: 'Is admin',
  label: 'Not Admin',
}

export const Basic = () => <Toggle label="Admin" />
export const withLabelChecked = () => (
  <Toggle label="Not Admin" labelChecked="Is admin" />
)
export default { component: Toggle, title: 'Toggle' }
