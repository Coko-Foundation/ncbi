/* eslint-disable no-debugger */
/* eslint-disable react/prop-types */
import React, { useContext, useState, useEffect } from 'react'
import styled from 'styled-components'
import { useApolloClient } from '@apollo/react-hooks'

import { useHistory } from 'react-router-dom'
import { ModalProvider } from '@pubsweet/ui/src/molecules/modal'
import { Action } from '@pubsweet/ui'

import CurrentUserContext, { CurrentUserProvider } from '../userContext'
import { MenuProvider } from '../menuContext'
import { AppBar } from '../../../ui/src/components'

const Root = styled.div``

const MainPage = styled.div`
  margin-top: 5px;
`
const ActionUI = styled(Action)`
  float: right;
  text-align: right;
  padding: 3px;
`

const localStorage = window.localStorage || undefined

const App = ({ children }) => {
  const history = useHistory()
  const [currentUser, setCurrentUser] = useState(null)
  const [currentLocation, setCurrentLocation] = useState(
    window.location.pathname,
  )
  const [pushRightAfter, setPushRightAfter] = useState(2)
  const [menu, setMenu] = useState({
    menu: {
      global: [
        <ActionUI
          // active={(currentLocation === '/admin/organization').toString()}
          to="/admin/organization"
        >
          Admin
        </ActionUI>,
        // <Action to="/admin/users/">Users</Action>,
      ],
      page: [],
    },
  })

  // todo fix this to update active prop of links
  // useEffect(() => {
  //   history.listen(location => {
  //     setCurrentLocation(location.pathname)
  //   })
  // }, [history])

  return (
    <ModalProvider>
      <Root>
        <CurrentUserProvider value={{ currentUser, setCurrentUser }}>
          {' '}
          <MenuProvider
            value={{ menu, setMenu, pushRightAfter, setPushRightAfter }}
          >
            <Navigation menu={menu} pushRightAfter={pushRightAfter || 1} />
            <MainPage>{children}</MainPage>
          </MenuProvider>
        </CurrentUserProvider>
      </Root>
    </ModalProvider>
  )
}

const Navigation = ({ menu, pushRightAfter }) => {
  const client = useApolloClient()
  const { currentUser } = useContext(CurrentUserContext)

  const logoutUser = () => {
    localStorage.removeItem('token')
    client.cache.reset()
    window.location.reload()
  }

  return (
    <>
      <AppBar
        brand="BCMS"
        navLinkComponents={menu.menu.page.concat(menu.menu.global)}
        onLogoutClick={() => logoutUser(client)}
        pushRightAfter={pushRightAfter}
        user={currentUser}
      />
    </>
  )
}

export default App
