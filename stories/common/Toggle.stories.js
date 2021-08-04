import React, { useState } from 'react'
import Toggle from '../../ui/components/common/Toggle'

export const Base = args => {
  const [isChecked, setIsChecked] = useState(false)

  return (
    <Toggle
      checked={isChecked}
      onClick={() => {
        setIsChecked(!isChecked)
      }}
      {...args}
    >
      Publish
    </Toggle>
  )
}

Base.args = {
  disabled: false,
  labelChecked: 'Published ',
  label: 'Not Published',
}

export const BasicLockedToggle = () => {
  const [isChecked, setIsChecked] = useState(false)

  return (
    <Toggle
      checked={isChecked}
      label="Not published"
      labelChecked="Is Published"
      locked
      onClick={() => {
        setIsChecked(!isChecked)
      }}
    />
  )
}

export const withLabelChecked = () => (
  <Toggle label="Not Admin" labelChecked="Is admin" />
)

export default { component: Toggle, title: 'common/Toggle' }
