import React from 'react'
import styled from 'styled-components'
import { compose } from 'recompose'

import { useQuery, useApolloClient } from '@apollo/react-hooks'

import { withRouter, Router } from 'react-router-dom'

import { AppBar } from '@pubsweet/ui'

import queries from '../graphql/'

const MainPage = styled.div`
  margin-top: 20px;
`

const Root = styled.div``

const localStorage = window.localStorage || undefined

const App = ({ children, history }) => {
  const client = useApolloClient()
  const logoutUser = () => {
    localStorage.removeItem('token')
    client.resetStore()
  }

  const { data } = useQuery(queries.currentUser)
  const currentUser = data && data.currentUser

  return (
    <Root>
      <Router history={history}>
        <AppBar
          brand={`NCBI`}
          navLinkComponents={[]}
          onLogoutClick={() => logoutUser(client)}
          user={currentUser}
        />
        <MainPage>{children}</MainPage>
      </Router>
    </Root>
  )
}

export default compose(withRouter)(App)
