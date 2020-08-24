import React from 'react'
import { withFormik } from 'formik'
import Signup from '../Register/SignUpForm'

const SignupFormik = withFormik({
  displayName: 'login',
  handleSubmit: (values, { setSubmitting }) => {
    setTimeout(() => {
      setSubmitting(false)
    }, 1000)
  },
  initialValues: {
    name: '',
    surname: '',
    username: '',
    email: '',
    password: '',
    confirmpassword: '',
    organisations: [],
  },
  mapPropsToValues: props => ({
    confirmpassword: props.confirmpassword,
    email: props.email,
    name: props.name,
    organisations: props.organisations || [],
    password: props.password,
    surname: props.surname,
    username: props.username,
    validUsername: true,
  }),
  validate: values => {
    const errors = {}
    const passwordNrRegex = /^(?=.*[0-9])/
    const passwordUpRegex = /^(?=.*[A-Z])/
    const passwordLowRegex = /^(?=.*[a-z])/

    const emailRegex = /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/
    if (!values.name) errors.name = 'Given name is required'
    if (!values.surname) errors.surname = 'Surname is required'

    if (!values.email) errors.email = 'Email is required'
    if (!emailRegex.test(values.email)) errors.email = 'Invalid email address'

    if (!values.password) errors.password = 'Password is required'
    if (values.password && values.password.length < 8)
      errors.password = 'Password must be 8 characters long.'

    if (!passwordNrRegex.test(values.password))
      errors.password = 'Password must contain a number'
    if (!passwordUpRegex.test(values.password))
      errors.password = 'Password must contain an uppercase letter'
    if (!passwordLowRegex.test(values.password))
      errors.password = 'Password must contain an lowercase letter'

    if (!values.confirmpassword)
      errors.confirmpassword = 'Confirm Password is required'

    if (values.confirmpassword !== values.password)
      errors.confirmpassword = 'Passwords must match'

    if (!values.username) errors.username = 'Username is required'

    if (!values.validUsername && !errors.username)
      errors.username = 'Choose another username this is already taken'
    if (values.organisations.length === 0)
      errors.organisations = 'At least one organization should be selected'

    console.log('Erorret:', errors)
    return errors
  },
})(Signup)

const SignupContainer = () => <SignupFormik />

export default SignupContainer
