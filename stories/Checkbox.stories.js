import React from 'react'
import { withKnobs, boolean } from '@storybook/addon-knobs'
import { Checkbox as DefaultCheckbox } from '@pubsweet/ui'
import { Checkbox } from '../ui/components'

export const Checked = () => (
  <Checkbox disabled={boolean('Disabled', false)} label="Label" />
)

export const CheckboxDefault = () => (
  <DefaultCheckbox checked={boolean('checked', false)} label="Label" />
)
export default {
  component: Checkbox,
  decorators: [withKnobs],
  title: 'Checkbox',
}
