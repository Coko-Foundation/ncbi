import React from 'react'
import { ButtonGroup, IconButton } from '../../ui/components'

export const Base = args => (
  <ButtonGroup {...args}>
    {' '}
    <IconButton primary>Publish</IconButton>
    <IconButton icon="plus-circle" outlined>
      Add
    </IconButton>
    <IconButton icon="trash" />
  </ButtonGroup>
)

export default {
  component: ButtonGroup,
  title: 'Common/Button Group',
}
