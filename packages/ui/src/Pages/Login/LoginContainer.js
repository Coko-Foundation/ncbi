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
  }),
  validate: values => {
    const errors = {}

    if (!values.username) {
      errors.username = 'Username isRequired'
    } else if (values.username.length > 15) {
      errors.username = 'Username is not valid'
    }
    if (!values.password) {
      errors.password = 'Password is Required'
    }
    return errors
  },
})(Login)

const LoginForm = () => <LoginFormik />

export default LoginForm
