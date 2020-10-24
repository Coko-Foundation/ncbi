import React from 'react'
import { Checkbox } from '../ui/components'

export const Base = args => <Checkbox {...args} />

Base.args = {
  disabled: false,
  label: 'something',
}

export default {
  component: Checkbox,
  title: 'Checkbox',
}
