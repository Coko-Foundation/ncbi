/* eslint-disable no-debugger */
/* eslint-disable react/prop-types */
import React, { useContext, useState } from 'react'
import styled from 'styled-components'
import { useApolloClient } from '@apollo/react-hooks'
import ReactNotification from 'react-notifications-component'
import 'react-notifications-component/dist/theme.css'
import { useRouteMatch } from 'react-router-dom'
import { ModalProvider } from '@pubsweet/ui/src/molecules/modal'
import { Action } from '@pubsweet/ui'

import CurrentUserContext, { CurrentUserProvider } from '../userContext'
import * as Constants from '../../config/constants'
import { ConstantsProvider } from '../constantsContext'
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
  const [currentUser, setCurrentUser] = useState(null)

  const [menu, setMenu] = useState({ menu: { page: [], pushRightAfter: 2 } })
  const s = str => {
    console.log('str', Constants.default[str])

    return Constants[str]
  }

  // const [constants, s] = useState({ Constants })

  return (
    <ModalProvider>
      <Root>
        <ReactNotification />
        <CurrentUserProvider value={{ currentUser, setCurrentUser }}>
          <ConstantsProvider value={{ Constants, s }}>
            <MenuProvider value={{ menu, setMenu }}>
              <Navigation {...menu} />
              <MainPage>{children}</MainPage>
            </MenuProvider>
          </ConstantsProvider>
        </CurrentUserProvider>
      </Root>
    </ModalProvider>
  )
}

const Navigation = ({ menu }) => {
  const client = useApolloClient()
  const { currentUser } = useContext(CurrentUserContext)

  const location = useRouteMatch({
    path: '/admin/organization',
    sensitive: true,
    strict: true,
  })

  const logoutUser = () => {
    localStorage.removeItem('token')
    client.cache.reset()
    window.location.reload()
  }

  const global = []
  if (currentUser && currentUser.admin) {
    global.push(
      <ActionUI active={location || false} to="/admin/organization">
        Admin
      </ActionUI>,
    )
  }

  return (
    <>
      <AppBar
        brand="BCMS"
        navLinkComponents={menu.page.concat(global)}
        onLogoutClick={() => logoutUser(client)}
        pushRightAfter={menu.pushRightAfter}
        user={currentUser}
      />
    </>
  )
}

export default App
