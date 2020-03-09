import React from 'react'
import { Route, Switch } from 'react-router-dom'

import { Button } from '@pubsweet/ui'
import { useModal } from '@pubsweet/ui/src/molecules/modal'

import Login from 'pubsweet-component-login'
import Signup from 'pubsweet-component-signup'

import App from './components/App'
import PrivateRoute from './components/PrivateRoute'

const HooksComponent = ({ hideModal }) => {
  const customLogic = () => {
    hideModal()
  }

  return (
    <>
      <>Hooks implementation</>
      <div>
        <Button onClick={hideModal}>Close</Button>
        <Button onClick={customLogic}>Agree</Button>
      </div>
    </>
  )
}

const routes = (
  <App>
    <Switch>
      <Route component={Signup} exact path="/signup" />
      <Route component={Login} path="/login" />
      <PrivateRoute component={() => <div>Welcome NCBI!</div>} exact path="/" />
      <PrivateRoute
        component={() => {
          const ctx = useModal({ component: HooksComponent })

          return (
            <Button
              onClick={e => {
                // eslint-disable-next-line no-debugger
                // debugger

                ctx.showModal(e)
              }}
            >
              Open with hooks
            </Button>
          )
        }}
        exact
        path="/modals"
      />
      <PrivateRoute
        component={() => <div>Welcome test NCBI!</div>}
        exact
        path="/test"
      />
      <PrivateRoute
        component={() => <div>Admin Page!</div>}
        exact
        path="/admin"
      />
      <PrivateRoute
        component={() => <div>Organization Admin Page !</div>}
        exact
        path="/organization"
      />
      <Route
        component={({ location }) => (
          <div>
            <h3>
              No match for <code>{location.pathname}</code>
            </h3>
          </div>
        )}
      />
    </Switch>
  </App>
)

export default routes
