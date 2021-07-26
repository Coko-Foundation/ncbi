/* eslint-disable react/jsx-key */

import React from 'react'

import { ActionBar, Button } from '../ui/components'

const itemList = [
  <Button icon="trash-2" status="primary">
    Delete
  </Button>,
]

const itemsList = [
  <Button icon="book" status="primary" />,
  <Button status="primary">Add </Button>,
  <Button status="primary">Edit</Button>,
  <Button status="primary">Delete</Button>,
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
