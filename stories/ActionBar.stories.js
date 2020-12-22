import React from 'react'
import { Button, IconButton } from '@pubsweet/ui'

import { ActionBar } from '../ui/components'

const leftComponents = [
  <IconButton icon="book" key="book" primary />,
  <Button key="add" primary>
    Add{' '}
  </Button>,
  <Button key="edit" primary>
    Edit
  </Button>,
  <Button key="delete" primary>
    Delete
  </Button>,
]

const rightComponents = [
  <Button key="edit" primary>
    Edit
  </Button>,
  <Button key="delete" primary>
    Delete
  </Button>,
]

export const ActionBarEmpty = () => <ActionBar />
export const ActionBarSingleButton = () => (
  <ActionBar leftComponents={leftComponents} />
)
export const ActionBarMultiButton = () => (
  <ActionBar leftComponents={leftComponents} />
)
export const ActionBarMultiButtonRight = () => (
  <ActionBar rightComponents={rightComponents} />
)

export const ActionBarMultiButtonBothSides = () => (
  <ActionBar
    leftComponents={leftComponents}
    rightComponents={rightComponents}
  />
)

export default { component: ActionBar, title: 'ActionBar' }
