import React from 'react'
import { withFormik } from 'formik'
import { useMutation } from '@apollo/react-hooks'
import { SIGNUP_USER } from './graphql/mutations'
import Signup from './Signup'

const handleSubmit = (
  values,
  { props, setSubmitting, setErrors, setValues, setStatus, resetForm },
) =>
  props
    .signupUser({
      variables: { input: values },
    })
    .then(({ data, errors }) => {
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

const EnhancedFormik = withFormik({
  displayName: 'signup',
  handleSubmit,
  initialValues: {
    email: '',
    password: '',
    confirmpassword: '',
    username: '',
    givename: '',
    surname: '',
    organisations: [],
  },
  mapPropsToValues: props => ({
    email: props.email,
    password: props.password,
    confirmpassword: props.confirmpassword,
    username: props.username,
    surname: props.surname,
    givename: props.givename,
    organisations: props.organisations,
  }),
})(Signup)

const SignupForm = () => {
  const [signupUser] = useMutation(SIGNUP_USER)

  return <EnhancedFormik signupUser={signupUser} />
}

export default SignupForm
