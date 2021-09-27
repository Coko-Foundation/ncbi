import React, { useState } from 'react'
import styled from 'styled-components'

import Toggle from '../../ui/components/common/Toggle'

const FullWidthToggle = styled(Toggle)`
  width: 100%;
`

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

export const withLabelLeft = () => {
  const [isChecked, setIsChecked] = useState(false)

  return (
    <Toggle
      checked={isChecked}
      label="Enable access"
      labelPosition="left"
      onClick={() => {
        setIsChecked(!isChecked)
      }}
    />
  )
}

export const FullWidthWithLabelLeft = () => {
  const [isChecked, setIsChecked] = useState(false)

  return (
    <FullWidthToggle
      checked={isChecked}
      label="Enable access"
      labelPosition="left"
      onClick={() => {
        setIsChecked(!isChecked)
      }}
    />
  )
}

export default { component: Toggle, title: 'common/Toggle' }
