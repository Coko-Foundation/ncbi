import React from 'react'
import { withFormik } from 'formik'
import { useMutation } from '@apollo/react-hooks'
import query from './graphql/mutations'
import Signup from '../Register/SignUpForm'

const handleSubmit = (
  values,
  { props: { registerUser }, setSubmitting, setStatus, resetForm },
) => {
  const { organisations, confirmpassword, validUsername, ...user } = values

  return registerUser({
    variables: { input: Object.assign({}, user, { organisations }) },
  })
    .then(({ errors }) => {
      if (!errors) {
        resetForm()
        setStatus({ success: 'User has been created successfully!' })
      }
    })
    .catch(e => {
      if (e.graphQLErrors) {
        setStatus({ error: e.graphQLErrors[0].message })
        setSubmitting(false)
      }
    })
}

const SignupFormik = withFormik({
  displayName: 'signup',
  handleSubmit,
  initialValues: {
    givenName: '',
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
    givenName: props.givenName,
    organisations: props.organisations || [],
    password: props.password,
    surname: props.surname,
    username: props.username,
    validUsername: false,
  }),
  validate: values => {
    const errors = {}
    const passwordNrRegex = /^(?=.*[0-9])/
    const passwordUpRegex = /^(?=.*[A-Z])/
    const passwordLowRegex = /^(?=.*[a-z])/

    const emailRegex = /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/
    if (!values.givenName) errors.givenName = 'Given name is required'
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
      errors.password = 'Password must contain a lowercase letter'

    if (!values.confirmpassword)
      errors.confirmpassword = 'Confirm Password is required'

    if (values.confirmpassword !== values.password)
      errors.confirmpassword = 'Passwords must match'

    if (!values.username) errors.username = 'Username is required'

    if (!values.validUsername && !errors.username)
      errors.username = 'Choose another username, this is already taken'
    if (values.organisations.length === 0)
      errors.organisations = 'At least one organization should be selected'

    return errors
  },
})(Signup)

const SignupContainer = () => {
  const [registerUser] = useMutation(query.REGISTER_REQUEST_USER)

  return <SignupFormik registerUser={registerUser} />
}

export default SignupContainer
