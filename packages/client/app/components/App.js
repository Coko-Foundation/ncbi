/* eslint-disable react/prop-types */
import React, { useContext, useState } from 'react'
import styled from 'styled-components'
import { useApolloClient } from '@apollo/react-hooks'

import { AppBar, Action } from '@pubsweet/ui'

import CurrentUserContext, { CurrentUserProvider } from '../userContext'

const Root = styled.div``

const MainPage = styled.div`
  margin-top: 20px;
`

const localStorage = window.localStorage || undefined

const App = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null)

  return (
    <Root>
      <CurrentUserProvider value={{ currentUser, setCurrentUser }}>
        {' '}
        <Navigation />
        <MainPage>{children}</MainPage>
      </CurrentUserProvider>
    </Root>
  )
}

const Navigation = () => {
  const client = useApolloClient()
  const { currentUser } = useContext(CurrentUserContext)

  const logoutUser = () => {
    localStorage.removeItem('token')
    client.cache.reset()
    window.location.reload()
  }
  const navlinks = currentUser
    ? [
        <Action to="/admin">Admin</Action>,
        <Action to="/organization">Organization</Action>,
      ]
    : []

  return (
    <AppBar
      brand="NCBI"
      navLinkComponents={navlinks}
      onLogoutClick={() => logoutUser(client)}
      user={currentUser}
    />
  )
}

export default App
