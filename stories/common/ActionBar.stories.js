import React from 'react'
import { Button, IconButton } from '@pubsweet/ui'

import { ActionBar, ButtonGroup } from '../../ui/components'

export const Base = () => (
  <ActionBar leftComponent={<IconButton icon="book" key="book" primary />} />
)

export const SingleButton = () => (
  <ActionBar leftComponent={<IconButton icon="book" key="book" primary />} />
)

export const MultiButton = () => (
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

export const RightSide = () => (
  <ActionBar
    rightComponent={
      <ButtonGroup>
        <Button key="edit" primary>
          Edit
        </Button>
        <Button key="delete" primary>
          Delete
        </Button>
      </ButtonGroup>
    }
  />
)

export const Center = () => (
  <ActionBar middleComponent={<IconButton icon="book" key="book" primary />} />
)

export const MultipleSides = () => (
  <ActionBar
    leftComponent={
      <ButtonGroup>
        <IconButton icon="book" key="book" primary />
        <Button key="add" primary>
          Add{' '}
        </Button>
      </ButtonGroup>
    }
    middleComponent={<IconButton icon="book" key="book" primary />}
    rightComponent={<IconButton icon="book" key="book" primary />}
  />
)

export default { component: ActionBar, title: 'Common/ActionBar' }
