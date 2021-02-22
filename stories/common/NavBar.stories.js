import React from 'react'

import { NavBar, ButtonGroup, Button, SvgIcon } from '../../ui/components'

export const Base = () => (
  <NavBar
    rightComponent={
      <ButtonGroup>
        <Button outlined status="primary">
          Preview TOC{' '}
        </Button>
        <Button icon="filter" status="primary" />
      </ButtonGroup>
    }
  >
    Collections and books
  </NavBar>
)

export const BookManagerNavBar = () => (
  <NavBar
    rightComponent={
      <ButtonGroup>
        <Button outlined status="primary">
          Preview TOC{' '}
        </Button>
        <Button icon="filter" status="primary" />
      </ButtonGroup>
    }
  >
    <SvgIcon name="collection" />
    Book Title
  </NavBar>
)

export default { component: NavBar, title: 'common/Nav Bar' }
