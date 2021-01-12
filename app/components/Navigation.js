/* eslint-disable react/prop-types */

import React, { useContext } from 'react'
import { useApolloClient, useMutation } from '@apollo/client'
import { useRouteMatch } from 'react-router-dom'

import { Action as ActionButton } from '@pubsweet/ui'

import MenuContext from '../menuContext'
import CurrentUserContext from '../userContext'
import { NCBI_URLS } from '../graphql'
import { getNcbiCookie, isLoggedinToMyNcbi } from '../../ui/common/cookie'
import { AppBar } from '../../ui/components'

const Navigation = () => {
  const client = useApolloClient()
  const { currentUser } = useContext(CurrentUserContext)
  const [getLogoutUrls] = useMutation(NCBI_URLS)

  const { menu: outerMenu } = useContext(MenuContext)
  const { menu } = outerMenu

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

export default Navigation
