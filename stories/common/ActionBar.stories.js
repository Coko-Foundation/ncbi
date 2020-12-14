import React from 'react'
import { Button, IconButton } from '@pubsweet/ui'

import { ActionBar, ButtonGroup } from '../../ui/components'

const rightComponent = (
  <ButtonGroup>
    <Button key="edit" primary>
      Edit
    </Button>
    <Button key="delete" primary>
      Delete
    </Button>
  </ButtonGroup>
)

export const ActionBarEmpty = () => <ActionBar />
export const ActionBarSingleButton = () => (
  <ActionBar leftComponent={<IconButton icon="book" key="book" primary />} />
)
export const ActionBarMultiButton = () => (
  <ActionBar
    leftComponent={
      <ButtonGroup>
        <IconButton icon="book" key="book" primary />
        <Button key="add" primary>
          Add{' '}
        </Button>
        <Button key="edit" primary>
          Edit
        </Button>
      </ButtonGroup>
    }
  />
)
export const ActionBarMultiButtonRight = () => (
  <ActionBar rightComponent={rightComponent} />
)

export const ActionBarMultiButtonBothSides = () => (
  <ActionBar
    leftComponent={
      <ButtonGroup>
        <IconButton icon="book" key="book" primary />
        <Button key="add" primary>
          Add{' '}
        </Button>
        <Button key="edit" primary>
          Edit
        </Button>
      </ButtonGroup>
    }
    middleComponent={<IconButton icon="book" key="book" primary />}
    rightComponent={<IconButton icon="book" key="book" primary />}
  />
)
export default { component: ActionBar, title: 'Common/ActionBar' }
