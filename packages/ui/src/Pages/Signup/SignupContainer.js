/* eslint-disable no-unused-expressions */
import React from 'react'
import { withFormik } from 'formik'
import { useMutation } from '@apollo/react-hooks'
import query from './graphql/mutations'
import Signup from './Signup'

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

const EnhancedFormik = withFormik({
  displayName: 'signup',
  handleSubmit,
  initialValues: {
    confirmpassword: '',
    email: '',
    givenName: '',
    organisations: [],
    password: '',
    surname: '',
    username: '',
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

    !values.givenName ? (errors.givenName = 'Given Name is required') : null
    values.confirmpassword !== values.password
      ? (errors.confirmpassword =
          'Confirm Password must be the same with Password')
      : null

    !values.password ? (errors.password = 'Password is required') : null
    !values.confirmpassword
      ? (errors.confirmpassword = 'Confirm Password is required')
      : null
    !values.surname ? (errors.surname = 'Surname is required') : null
    !values.username ? (errors.username = 'Username is required') : null
    !values.validUsername && !errors.username
      ? (errors.username = 'Choose another username this is already taken')
      : null
    !values.email ? (errors.email = 'Email is required') : null
    values.organisations.length === 0
      ? (errors.organisations = 'At least one organization should be selected')
      : null

    !/^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(values.email)
      ? (errors.email = 'Invalid email address')
      : null

    return errors
  },
})(Signup)

const SignupForm = () => {
  const [registerUser] = useMutation(query.REGISTER_REQUEST_USER)

  return <EnhancedFormik registerUser={registerUser} />
}

export default SignupForm
