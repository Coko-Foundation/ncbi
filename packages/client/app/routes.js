import React from 'react'
import { Route, Switch } from 'react-router-dom'
import Login from 'pubsweet-component-login'
import Signup from 'pubsweet-component-signup'

import App from './components/App'
import PrivateRoute from './components/PrivateRoute'
import { EditOrganisations, OrganisationsPage } from '../../ui/src/Pages'

const routes = (
  <App>
    <Switch>
      <Route component={Signup} exact path="/signup" />
      <Route component={Login} path="/login" />
      <PrivateRoute component={() => <div>Welcome NCBI!</div>} exact path="/" />
      <PrivateRoute
        component={() => <OrganisationsPage />}
        exact
        path="/admin/users"
      />

      <PrivateRoute
        component={() => <OrganisationsPage />}
        exact
        path="/admin/organisation"
      />
      <PrivateRoute
        component={props => <EditOrganisations {...props} />}
        exact
        path="/admin/organisation/:organisationId"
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
