import React from 'react'

import { NavBar } from '../ui/components'

export const NavBarEmpty = () => {
  const { menu } = { menu: { page: [], pushRightAfter: 2 } }
  const global = []
  const title = 'Collections and books'
  return (
    <NavBar
      navLinkComponents={menu.page.concat(global)}
      pushRightAfter={2}
      title={title}
    />
  )
}

export default { component: NavBar, title: 'NavBar' }
