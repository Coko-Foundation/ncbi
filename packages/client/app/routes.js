import React from 'react'
import { Route, Switch } from 'react-router-dom'
import Login from 'pubsweet-component-login'
import Signup from 'pubsweet-component-signup'

import App from './components/App'
import PrivateRoute from './components/PrivateRoute'
import { AdminPage, UsersPage } from '../../ui/src/Pages'

const routes = (
  <App>
    <Switch>
      <Route component={Signup} exact path="/signup" />
      <Route component={Login} path="/login" />
      <PrivateRoute component={() => <div>Welcome NCBI!</div>} exact path="/" />
      <PrivateRoute component={() => <AdminPage />} exact path="/admin/home" />
      <PrivateRoute component={() => <UsersPage />} exact path="/admin/users" />

      <PrivateRoute
        component={() => <div>organization Admin Page!</div>}
        exact
        path="/admin/organization"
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
