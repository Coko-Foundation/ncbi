/* eslint-disable no-debugger */
/* eslint-disable react/prop-types */
import React, { useContext, useState } from 'react'
import styled from 'styled-components'
import { useApolloClient } from '@apollo/react-hooks'

import { ModalProvider } from '@pubsweet/ui/src/molecules/modal'
import { Action, AppBar } from '@pubsweet/ui'

import CurrentUserContext, { CurrentUserProvider } from '../userContext'
import { MenuProvider } from '../menuContext'

const Root = styled.div``

const MainPage = styled.div`
  margin-top: 20px;
`
const ActionUI = styled(Action)`
  float: right;
  text-align: right;
`

const localStorage = window.localStorage || undefined

const App = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null)
  const [menu, setMenu] = useState({
    menu: {
      global: [
        <ActionUI to="/admin/home">Admin</ActionUI>,
        <Action to="/admin/organization">Organization</Action>,
        <Action to="/admin/users">Users</Action>,
      ],
      page: [],
    },
  })
  return (
    <ModalProvider>
      <Root>
        <CurrentUserProvider value={{ currentUser, setCurrentUser }}>
          {' '}
          <MenuProvider value={{ menu, setMenu }}>
            <Navigation menu={menu} />
            <MainPage>{children}</MainPage>
          </MenuProvider>
        </CurrentUserProvider>
      </Root>
    </ModalProvider>
  )
}

const Navigation = ({ menu }) => {
  const client = useApolloClient()
  const { currentUser } = useContext(CurrentUserContext)

  const logoutUser = () => {
    localStorage.removeItem('token')
    client.cache.reset()
    window.location.reload()
  }

  console.log(menu, 44444)

  return (
    <AppBar
      brand="NCBI"
      navLinkComponents={menu.menu.global.concat(menu.menu.page)}
      onLogoutClick={() => logoutUser(client)}
      user={currentUser}
    />
  )
}

export default App
