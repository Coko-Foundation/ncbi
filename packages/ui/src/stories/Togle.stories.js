import React from 'react'
// import { Button, IconButton } from '@pubsweet/ui'

// import { useModal } from '@pubsweet/ui/src/molecules/modal'
import { Toggle } from '../components'

export const Basic = () => <Toggle />
export const withLabel = () => <Toggle label="Admin" />
export const withLabelChecked = () => (
  <Toggle label="Not Admin" labelChecked="Is admin" />
)

export default { component: Toggle, title: 'Togle' }
