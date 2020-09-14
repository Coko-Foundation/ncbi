import React from 'react'

import { NavBar } from '../components'

export const NavBarEmpty = () => {
  const { menu } = { menu: { page: [], pushRightAfter: 2 } }
  const global = []
  const title = 'Collections and books'
  return (
    <NavBar
      title={title}
      navLinkComponents={menu.page.concat(global)}
      pushRightAfter={2}
    />
  )
}

export default { component: NavBar, title: 'NavBar' }
