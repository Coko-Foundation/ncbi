import React from 'react'
import { Button, IconButton } from '../ui/components'

export const Base = args => <IconButton {...args}>Publish</IconButton>

Base.args = {
  disabled: false,
  primary: true,
  icon: 'plus-circle',
  iconPosition: 'start',
}

export const Primary = () => <IconButton primary>Publish</IconButton>

export const Secondary = () => (
  <IconButton secondary>Ready to publish</IconButton>
)

export const PrimaryWithIcon = () => (
  <IconButton icon="plus-circle" primary>
    Add
  </IconButton>
)

export const Danger = () => (
  <IconButton danger icon="x">
    Reject user
  </IconButton>
)

export const OutlinedPrimary = () => (
  <IconButton outlined>Collapse all</IconButton>
)

export const OutlinedWithIcon = () => (
  <IconButton icon="download" outlined>
    Download
  </IconButton>
)

export const IconOnlyButton = () => <IconButton icon="download" outlined />

export const FilterButton = () => <IconButton icon="filter" outlined />

export const IconOnlyButtonDanger = () => (
  <IconButton danger icon="trash" outlined />
)

export default {
  component: Button,
  title: 'Button',
  argTypes: {
    onClick: {
      action: 'clicked',
    },
  },
}
