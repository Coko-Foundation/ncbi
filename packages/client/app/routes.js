import React from 'react'
import { Route, Switch } from 'react-router-dom'
import Login from 'pubsweet-component-login'
import { Login as LoginPage } from '../../ui/src/Pages/Login/'

import App from './components/App'
import PrivateRoute from './components/PrivateRoute'
import {
  EditOrganisations,
  OrganisationsPage,
  Signup,
  UsersPage,
  DashboardPage,
  BookManagerPage,
  BookComponentPage,
} from '../../ui/src/Pages'

const routes = (
  <App>
    <Switch>
      <Route component={Signup} exact path="/signup" />
      <Route component={Login} path="/login" />
      <Route component={LoginPage} path="/login-page" />

      <PrivateRoute
        component={props => <DashboardPage {...props} />}
        exact
        path="/"
      />
      <PrivateRoute
        component={props => <UsersPage {...props} />}
        path="/admin/users/:organization"
      />

      <PrivateRoute
        component={props => <OrganisationsPage {...props} />}
        exact
        path="/admin/organization"
      />
      <PrivateRoute
        component={props => <EditOrganisations {...props} />}
        exact
        path="/admin/organization/:organisationId"
      />

      <PrivateRoute
        component={props => <BookManagerPage {...props} />}
        exact
        path="/bookmanager/:bookId"
      />

      <PrivateRoute
        component={props => <BookComponentPage {...props} />}
        exact
        path="/bookmanager/:bookId/:bookComponentId"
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
