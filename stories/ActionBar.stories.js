import React from 'react'
import styled from 'styled-components'
import { Button, IconButton } from '@pubsweet/ui'

import { ActionBar } from '../ui/components'

const rightComponent = [
  <Button key="edit" primary>
    Edit
  </Button>,
  <Button key="delete" primary>
    Delete
  </Button>,
]

const Left = styled.div`
  display: flex;
`

const Middle = styled.div`
  display: flex;
`

const Right = styled.div`
  display: flex;
`

export const ActionBarEmpty = () => <ActionBar />
export const ActionBarSingleButton = () => (
  <ActionBar leftComponent={<IconButton icon="book" key="book" primary />} />
)
export const ActionBarMultiButton = () => (
  <ActionBar
    leftComponent={
      <Left>
        <IconButton icon="book" key="book" primary />
        <Button key="add" primary>
          Add{' '}
        </Button>
        <Button key="edit" primary>
          Edit
        </Button>
      </Left>
    }
  />
)
export const ActionBarMultiButtonRight = () => (
  <ActionBar rightComponent={rightComponent} />
)

export const ActionBarMultiButtonBothSides = () => (
  <ActionBar
    leftComponent={
      <Left>
        <IconButton icon="book" key="book" primary />
        <Button key="add" primary>
          Add{' '}
        </Button>
        <Button key="edit" primary>
          Edit
        </Button>
      </Left>
    }
    middleComponent={
      <Middle>
        <IconButton icon="book" key="book" primary />
      </Middle>
    }
    rightComponent={
      <Right>
        <IconButton icon="book" key="book" primary />
      </Right>
    }
  />
)

export default { component: ActionBar, title: 'ActionBar' }
