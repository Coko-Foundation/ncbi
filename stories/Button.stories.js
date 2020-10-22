import React from 'react'
import { withKnobs, text, boolean, radios } from '@storybook/addon-knobs'
import { Button, IconButton } from '../ui/components'

export const Primary = () => (
  <IconButton disabled={boolean('Disabled', false)} primary>
    {text('Label', 'Publish')}
  </IconButton>
)

export const Secondary = () => (
  <IconButton disabled={boolean('Disabled', false)} secondary>
    {text('Label', 'Ready to publish')}
  </IconButton>
)
export const PrimaryWithIcon = () => (
  <IconButton
    disabled={boolean('Disabled', false)}
    icon={text('Icon', 'plus-circle')}
    iconPosition={radios('Icon position', ['start', 'end'])}
    primary
  >
    {text('Label', 'Add')}
  </IconButton>
)

export const Danger = () => (
  <IconButton
    danger
    disabled={boolean('Disabled', false)}
    icon={text('Icon', 'x')}
    iconPosition={radios('Icon position', ['start', 'end'])}
  >
    {text('Label', 'Reject user')}
  </IconButton>
)

export const OutlinedPrimary = () => (
  <IconButton disabled={boolean('Disabled', false)} outlined>
    {text('Label', 'Collapse all')}
  </IconButton>
)
export const OutlinedWithIcon = () => (
  <IconButton
    disabled={boolean('Disabled', false)}
    icon={text('Icon', 'download')}
    iconPosition={radios('Icon position', ['start', 'end'])}
    outlined
  >
    {text('Label', 'Download')}
  </IconButton>
)
export const IconOnlyButton = () => (
  <IconButton
    disabled={boolean('Disabled', false)}
    icon={text('Icon', 'download')}
    iconPosition={radios('Icon position', ['start', 'end'])}
    outlined
  />
)
export const FilterButton = () => (
  <IconButton
    disabled={boolean('Disabled', false)}
    icon={text('Icon', 'filter')}
    outlined={boolean('Outlined', true)}
  />
)

export const IconOnlyButtonDanger = () => (
  <IconButton
    danger
    disabled={boolean('Disabled', false)}
    icon="trash"
    outlined
  />
)

export default { component: Button, decorators: [withKnobs], title: 'Button' }
