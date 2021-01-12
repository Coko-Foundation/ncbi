import React from 'react'
import { Route, Switch } from 'react-router-dom'

import { PageLayout } from '@coko/client'

import Navigation from './components/Navigation'
import App from './components/App'
import PrivateRoute from './components/PrivateRoute'
import {
  EditOrganisations,
  AdminTabs,
  Signup,
  SignUpNcbi,
  Login,
  LoginNcbi,
  UsersPage,
  DashboardPage,
  BookManagerPage,
  BookComponentPage,
} from '../ui/Pages'

const routes = (
  <App>
    <PageLayout navComponent={Navigation} padPages={false}>
      <Switch>
        <Route component={Signup} exact path="/signup" />
        <Route component={Login} path="/login" />

        <Route component={SignUpNcbi} exact path="/signUpNcbi" />
        <Route component={LoginNcbi} path="/loginNcbi" />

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
          component={props => <AdminTabs {...props} />}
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
    </PageLayout>
  </App>
)

export default routes
