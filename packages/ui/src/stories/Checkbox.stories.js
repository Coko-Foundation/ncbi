import React from 'react'
import { withKnobs, boolean } from '@storybook/addon-knobs'
import { Checkbox } from '@pubsweet/ui'

export const Checked = () => (
  <Checkbox checked={boolean('checked', false)} label="Label" />
)

export default {
  component: Checkbox,
  decorators: [withKnobs],
  title: 'Checkbox',
}
