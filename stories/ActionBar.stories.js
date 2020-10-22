import React from 'react'
import { Button, IconButton } from '@pubsweet/ui'

import { ActionBar } from '../ui/components'

const itemList = [
  <IconButton icon="trash" primary>
    Delete
  </IconButton>,
]
const itemsList = [
  <IconButton icon="book" primary />,
  <Button primary>Add </Button>,
  <Button primary>Edit</Button>,
  <Button primary>Delete</Button>,
]

export const ActionBarEmpty = () => <ActionBar />
export const ActionBarSingleButton = () => <ActionBar items={itemList} />
export const ActionBarMultiButton = () => <ActionBar items={itemsList} />
export const ActionBarMultiButtonRight = () => (
  <ActionBar rightItems={itemsList} />
)

export const ActionBarMultiButtonBothSides = () => (
  <ActionBar items={itemList} rightItems={itemsList} />
)

export default { component: ActionBar, title: 'ActionBar Button' }
