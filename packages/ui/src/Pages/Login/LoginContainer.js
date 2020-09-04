<<<<<<< HEAD
import { compose, withState, withHandlers } from 'recompose'
import { withFormik } from 'formik'

import { graphql } from '@apollo/react-hoc'
import config from 'config'
import { LOGIN_USER } from './graphql/mutations'
import Login from './LoginForm'

const getNextUrl = () => {
  const url = new URL(window.location.href)

  const redirectLink = config['pubsweet-client']['login-redirect']
  return `${url.searchParams.get('next') || redirectLink}`
}

const localStorage = window.localStorage || undefined

const handleSubmit = (values, { props, setSubmitting, setErrors }) =>
  props
    .loginUser({ variables: { input: values } })
    .then(({ data, errors }) => {
      if (!errors) {
        localStorage.setItem('token', data.loginUser.token)
        setTimeout(() => {
          props.onLoggedIn(getNextUrl())
        }, 100)
      }
    })
    .catch(e => {
      if (e.graphQLErrors && e.graphQLErrors.length > 0) {
        setSubmitting(false)
        setErrors(e.graphQLErrors[0].message)
      }
    })

const LoginFormik = withFormik({
  displayName: 'login',
  handleSubmit,
  mapPropsToValues: props => ({
    username: '',
    password: '',
    // TODO: remember: false,
=======
import React from 'react'
import { withFormik } from 'formik'
import Login from './LoginForm'

const LoginFormik = withFormik({
  displayName: 'login',
  handleSubmit: (values, { setSubmitting }) => {
    setTimeout(() => {
      setSubmitting(false)
    }, 1000)
  },
  mapPropsToValues: props => ({
    username: '',
    password: '',
    remember: false,
>>>>>>> 18271d00811d3edf02661aaee8f3d8c6d38d16b7
  }),
  validate: values => {
    const errors = {}

    if (!values.username) {
<<<<<<< HEAD
      errors.username = 'Username is required'
=======
      errors.username = 'Username isRequired'
>>>>>>> 18271d00811d3edf02661aaee8f3d8c6d38d16b7
    } else if (values.username.length > 15) {
      errors.username = 'Username is not valid'
    }
    if (!values.password) {
<<<<<<< HEAD
      errors.password = 'Password is required'
=======
      errors.password = 'Password is Required'
>>>>>>> 18271d00811d3edf02661aaee8f3d8c6d38d16b7
    }
    return errors
  },
})(Login)

<<<<<<< HEAD
export default compose(
  graphql(LOGIN_USER, {
    name: 'loginUser',
  }),
  withState('redirectLink', 'loggedIn', null),
  withHandlers({
    onLoggedIn: ({ loggedIn }) => returnUrl => loggedIn(() => returnUrl),
  }),
)(LoginFormik)
=======
const LoginForm = () => <LoginFormik />

export default LoginForm
>>>>>>> 18271d00811d3edf02661aaee8f3d8c6d38d16b7
