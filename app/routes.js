import React from 'react'
import { Redirect, Route, Switch } from 'react-router-dom'

// import PasswordReset from '@pubsweet/component-password-reset-client/src/PasswordReset'

// import Dashboard from './components/Dashboard'
// import AssignReviewers from './components/AssignReviewers'
// import NavigationBar from './components/NavigationBar'
// import Login from './components/login/LoginContainer'
// import Signup from './components/signup/SignupContainer'
// import Submit from './components/Submit'
// import TeamManager from './components/TeamManager'
// import Verification from './components/signup/Verification'

// import UserProfile from './components/compose/UserProfile'

// import AdminRoute from './components/AdminRoute'
// import Page from './components/Page'
// import PageLayout from './components/PageLayout'
// import Private from './components/Private'


const routes = (
  <div>
    <Route component={() => { return <div>Welcome NCBI!</div> }} path="/" />
  </div>
)

export default routes
