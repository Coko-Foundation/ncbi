import React from 'react'
import { withKnobs, text, boolean } from '@storybook/addon-knobs'
import { Button, IconButton } from '../components'

export const Primary = () => <Button primary>Hello th sdfgzsdfgdgsfis</Button>

export const PrimaryDisabled = () => (
  <Button disabled={boolean('Disabled', true)} primary>
    {text('Label', 'Hello disabled')}
  </Button>
)
export const PrimaryWithIcon = () => (
  <Button icon="plus-circle" primary>
    Add
  </Button>
)

export const DefaultButton = () => <IconButton>Hide archived</IconButton>
export const DefaultPrimaryButton = () => (
  <IconButton primary>Primary default</IconButton>
)
export const DefaultSecondaryButton = () => (
  <IconButton secondary>Secondary default</IconButton>
)
export const StartIconButton = () => (
  <IconButton icon="archive">Archive</IconButton>
)

export const IconOnlyButton = () => <IconButton icon="archive" />
export const IconOnlyButtonDanger = () => <IconButton danger icon="trash" />

export const Secondary = () => <Button>Hello</Button>
export const SecondaryDisabled = () => <Button disabled>Hello</Button>
export const SecondaryWithIcon = () => (
  <Button icon="arrow_right" secondary>
    Hello
  </Button>
)

// When we pass only an icon parameter we get a round button
export const IconOnlyButtonPrimary = () => <Button icon="plus" primary />
export const IconOnlyButtonSecondary = () => <Button icon="plus" secondary />

export const IconAtTheEnd = () => (
  <Button icon="plus" iconPosition="end" primary>
    Add
  </Button>
)

export default { component: Button, decorators: [withKnobs], title: 'Button' }
