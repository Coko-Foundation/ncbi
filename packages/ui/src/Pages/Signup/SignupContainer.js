import React from 'react'
import { withFormik } from 'formik'
import { useMutation } from '@apollo/react-hooks'
import { REGISTER_REQUEST_USER } from './graphql/mutations'
import Signup from './Signup'

const handleSubmit = (
  values,
  { props: { registerUser }, setSubmitting, setStatus, resetForm },
) => {
  const { organisations, ...metadata } = values
  //delete metadata.confirmpassword
  console.log({ metadata, organisations })
  return registerUser({
    variables: { input: { metadata: JSON.stringify(metadata), organisations } },
    //variables: { input: metadata },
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
    email: '',
    password: '',
    confirmpassword: '',
    username: '',
    givenName: '',
    surname: '',
    organisations: [],
  },
  mapPropsToValues: props => ({
    email: props.email,
    password: props.password,
    confirmpassword: props.confirmpassword,
    username: props.username,
    surname: props.surname,
    givenName: props.givenName,
    organisations: props.organisations,
  }),
})(Signup)

const SignupForm = () => {
  const [registerUser] = useMutation(REGISTER_REQUEST_USER)

  return <EnhancedFormik registerUser={registerUser} />
}

export default SignupForm
