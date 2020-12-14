/* eslint-disable react/jsx-props-no-spreading */
/* eslint-disable react/prop-types */
import React, { useContext, useState } from 'react'
import { get } from 'lodash'
import { useApolloClient, useMutation } from '@apollo/client'
import ReactNotification from 'react-notifications-component'
import 'react-notifications-component/dist/theme.css'
import { useRouteMatch } from 'react-router-dom'
import { Action as ActionButton } from '@pubsweet/ui'

import { ModalProvider } from '@pubsweet/ui/src/molecules/modal'
import * as constants from '../../config/constants.json'
import { MenuProvider } from '../menuContext'
import { AppBar } from '../../ui/components'

import CurrentUserContext, { CurrentUserProvider } from '../userContext'
import { ConstantsProvider } from '../constantsContext'
import { NCBI_URLS } from '../graphql'
import { getNcbiCookie, isLoggedinToMyNcbi } from '../../ui/common/cookie'

const localStorage = window.localStorage || undefined

const App = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null)

  const [menu, setMenu] = useState({ menu: { page: [], pushRightAfter: 2 } })

  return (
    <ModalProvider>
      <div>
        <ReactNotification />
        <CurrentUserProvider value={{ currentUser, setCurrentUser }}>
          <ConstantsProvider value={{ s: str => get(constants.default, str) }}>
            <MenuProvider value={{ menu, setMenu }}>
              <Navigation {...menu} />
              <div>{children}</div>
            </MenuProvider>
          </ConstantsProvider>
        </CurrentUserProvider>
      </div>
    </ModalProvider>
  )
}

const Navigation = ({ menu }) => {
  const client = useApolloClient()
  const { currentUser } = useContext(CurrentUserContext)
  const [getLogoutUrls] = useMutation(NCBI_URLS)

  const location = useRouteMatch({
    path: '/admin/organization',
    sensitive: true,
    strict: true,
  })

  const logoutUser = async () => {
    localStorage.removeItem('token')
    client.cache.reset()

    if (isLoggedinToMyNcbi()) {
      const cookie = getNcbiCookie()

      const {
        data: {
          getNcbiUrls: { signOutURL },
        },
      } = await getLogoutUrls({ variables: { cookie } })

      window.location.href = `${signOutURL}?back_url=${window.location.href}`
    } else {
      window.location.reload()
    }
  }

  const global = []

  if (currentUser && currentUser.auth.isSysAdmin) {
    global.push(
      <ActionButton
        active={!!location}
        data-test-id="admin-page"
        to="/admin/organization"
      >
        Admin
      </ActionButton>,
    )
  }

  if (currentUser) {
    return (
      <AppBar
        brand="BCMS"
        navLinkComponents={menu.page.concat(global)}
        onLogoutClick={() => logoutUser(client)}
        pushRightAfter={menu.pushRightAfter}
        user={currentUser}
      />
    )
  }

  return null
}

export default App
