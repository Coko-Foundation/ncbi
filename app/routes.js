import React, { useContext, useEffect, useState } from 'react'
import { Route, Switch, Redirect } from 'react-router-dom'
// import { useQuery } from '@apollo/client'
import { PageLayout } from '@coko/client'
import App from './components/App'
import PrivateRoute from './components/PrivateRoute'
import CurrentUserContext from './userContext'

import Navigation from './components/Navigation'
import {
  Signup,
  SignUpNcbi,
  Login,
  LoginNcbi,
  SysAdminPage,
  BookManagerPage,
  BookComponentPage,
  OrganizationsPage,
  CollectionManagerPage,
} from '../ui/Pages'

import { CreateBook, Organization } from './pages'

const getAccessedOrganizations = currentUser => {
  const accessedORgs = currentUser.organisations.filter(x => {
    const userRole = x.teams.find(y => y.role === 'user')
    const member = userRole?.members.find(mem => mem.user.id === currentUser.id)
    return member.status === 'enabled'
  })

  return accessedORgs
}

const getOrganizationComponent = props => {
  const { currentUser } = useContext(CurrentUserContext)
  const [loading, setIsLoading] = useState(true)

  useEffect(() => {
    setIsLoading(false)
  }, [currentUser])

  if (!loading && currentUser) {
    const accesedOrgs = getAccessedOrganizations(currentUser)

    if (
      currentUser?.auth.isSysAdmin ||
      currentUser?.auth.isPDF2XMLVendor ||
      accesedOrgs.find(x => x.id === props.match.params.organizationId)
    ) {
      return <Organization {...props} />
    }

    return <Redirect to="/organizations" />
  }

  return 'loading'
}

const getDashboardComponent = props => {
  const { currentUser } = useContext(CurrentUserContext)
  const [loading, setIsLoading] = useState(true)

  useEffect(() => {
    setIsLoading(false)
  }, [currentUser])

  if (!loading && currentUser) {
    if (currentUser?.auth.isSysAdmin || currentUser?.auth.isPDF2XMLVendor) {
      return <SysAdminPage {...props} />
    }

    return <Redirect to="/organizations" />
  }

  return 'Loading...'
}

const getOrganizationListComponent = props => {
  const { currentUser } = useContext(CurrentUserContext)
  const [loading, setIsLoading] = useState(true)

  useEffect(() => {
    setIsLoading(false)
  }, [currentUser])

  if (!loading && currentUser) {
    if (currentUser?.auth.isSysAdmin || currentUser?.auth.isPDF2XMLVendor) {
      return <Redirect to="/dashboard" />
    }

    if (getAccessedOrganizations(currentUser).length !== 1) {
      return <OrganizationsPage {...props} />
    }

    return (
      <Redirect
        to={`/organizations/${getAccessedOrganizations(currentUser)[0].id}`}
      />
    )
  }

  return 'Loading...'
}

const routes = (
  <App>
    <PageLayout navComponent={Navigation} padPages={false}>
      <Switch>
        <Route component={Signup} exact path="/signup" />

        <Route component={Login} path="/login" />

        <Route component={SignUpNcbi} exact path="/signUpNcbi" />

        <Route component={LoginNcbi} path="/loginNcbi" />

        <PrivateRoute
          component={() => <Redirect to="/organizations" />}
          exact
          path="/"
        />

        <PrivateRoute
          component={getOrganizationListComponent}
          exact
          path="/organizations"
        />

        <PrivateRoute
          component={getDashboardComponent}
          exact
          path="/dashboard"
        />

        <PrivateRoute
          component={getOrganizationComponent}
          exact
          path="/organizations/:organizationId"
        />

        <PrivateRoute
          component={CreateBook}
          exact
          path="/organizations/:organizationId/createBook"
        />

        <PrivateRoute
          component={props => <BookManagerPage {...props} />}
          exact
          path="/organizations/:organizationId/bookmanager/:bookId"
        />

        <PrivateRoute
          component={props => <BookComponentPage {...props} />}
          exact
          path="/organizations/:organizationId/bookmanager/:bookId/:bookComponentId"
        />

        <PrivateRoute
          component={props => <CollectionManagerPage {...props} />}
          exact
          path="/organizations/:organizationId/collectionmanager/:collectionId"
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
