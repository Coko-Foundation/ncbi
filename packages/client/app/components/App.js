/* eslint-disable react/prop-types */
import React, { useContext, useState } from 'react'
import styled from 'styled-components'
import { useApolloClient } from '@apollo/react-hooks'

import { useModal, ModalProvider } from '@pubsweet/ui/src/molecules/modal'
import { AppBar, Action, Button, IconButton } from '@pubsweet/ui'
import {
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
} from '../../../ui/src/components'

import CurrentUserContext, { CurrentUserProvider } from '../userContext'

const Root = styled.div``

const MainPage = styled.div`
  margin-top: 20px;
`

const localStorage = window.localStorage || undefined

// eslint-disable-next-line react/prop-types
const HooksComponent = ({ hideModal }) => {
  const customLogic = () => {
    hideModal()
  }

  return (
    <Modal role="dialog">
      <ModalHeader hideModal={hideModal}>New Organization</ModalHeader>
      <ModalBody>
        <input />
      </ModalBody>
      <ModalFooter>
        <Button onClick={customLogic} primary>
          Save
        </Button>
      </ModalFooter>
    </Modal>
  )
}

const NewOrg = () => {
  const ctx = useModal({ component: HooksComponent })
  return (
    <IconButton
      icon="plus"
      onClick={e => {
        ctx.showModal(e)
      }}
      primary
    >
      New Organization
    </IconButton>
  )
}

const App = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null)

  return (
    <ModalProvider>
      <Root>
        <CurrentUserProvider value={{ currentUser, setCurrentUser }}>
          {' '}
          <Navigation />
          <MainPage>{children}</MainPage>
        </CurrentUserProvider>
      </Root>
    </ModalProvider>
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
        <Action to="/admin/home">Admin</Action>,
        <Action to="/admin/organization">Organization</Action>,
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
