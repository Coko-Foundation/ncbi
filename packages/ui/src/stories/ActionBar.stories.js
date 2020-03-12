import React from 'react'
import { Button, IconButton } from '@pubsweet/ui'

import { ActionBar } from '../components'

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
export const ActionBarSingleButton = () => <ActionBar listItems={itemList} />
export const ActionBarMultiButton = () => <ActionBar listItems={itemsList} />
export const ActionBarMultiButtonRight = () => (
  <ActionBar rightListItems={itemsList} />
)

export const ActionBarMultiButtonBothSides = () => (
  <ActionBar listItems={itemList} rightListItems={itemsList} />
)

export default { component: ActionBar, title: 'ActionBar Button' }
