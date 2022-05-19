/* eslint-disable react/prop-types */
import React from 'react'
import styled from 'styled-components'
import { Field } from 'formik'
import { useLazyQuery } from '@apollo/client'
import { debounce } from 'lodash'
import { Link, ErrorText } from '@pubsweet/ui'
import { th } from '@pubsweet/ui-toolkit'

import userquery from './graphql'

import { FormWrapper, SuccessText } from '../../components/FormElements'

import { TextFieldComponent, Button } from '../../components'

const FormNotes = styled.div`
  color: ${th('colorText')};
  display: flex;
  margin-bottom: 0;
  margin-top: 12px;
`

const RegisterNcbi = styled.div`
  text-align: left;

  > a {
    color: ${th('colorPrimary')};
  }
`

const SubmitButton = styled(Button)`
  width: 100%;
`

const Login = styled.div`
  flex-grow: 1;
  text-align: right;

  > a {
    color: ${th('colorPrimary')};
  }
`

const InlineInputs = styled.div`
  display: flex;
  flex-direction: row;

  > div {
    width: 50%;
  }
`

const SignupForm = ({ handleSubmit, isValid, status, setFieldValue }) => {
  const [checkUser] = useLazyQuery(userquery.CHECK_USER, {
    onCompleted: res => {
      setFieldValue('validUsername', !res.checkUser)
    },
  })

  const validateUsername = debounce(value => {
    if (value != null) {
      checkUser({ variables: { search: value } })
    }
  })

  return (
    <FormWrapper>
      <form onSubmit={handleSubmit}>
        <InlineInputs>
          <Field
            component={TextFieldComponent}
            label="Given name"
            name="givenName"
          />
          <Field
            component={TextFieldComponent}
            label="Surname"
            name="surname"
          />
        </InlineInputs>
        <Field
          component={TextFieldComponent}
          label="Username"
          name="username"
          validate={validateUsername}
        />
        <Field component={TextFieldComponent} label="Email" name="email" />
        <Field
          component={TextFieldComponent}
          label="Password"
          name="password"
          type="password"
        />
        <Field
          component={TextFieldComponent}
          label="Confirm Password"
          name="confirmpassword"
          type="password"
        />
        {status && status.success && (
          <SuccessText>{status.success}</SuccessText>
        )}
        {status && status.error && <ErrorText>{status.error}</ErrorText>}
        <SubmitButton
          disabled={!isValid}
          onClick={handleSubmit}
          status="primary"
        >
          Register
        </SubmitButton>
      </form>
      <FormNotes>
        <RegisterNcbi>
          <Link to="/loginNcbi">Register with myNCBI</Link>
        </RegisterNcbi>
        <Login>
          Already have an account ? <Link to="/login">Log in</Link>
        </Login>
      </FormNotes>
    </FormWrapper>
  )
}

export default SignupForm
