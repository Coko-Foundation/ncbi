/* eslint-disable react/prop-types */
import React, { useState } from 'react'
import { Redirect } from 'react-router-dom'
import styled from 'styled-components'
import { th } from '@pubsweet/ui-toolkit'
import { ErrorText, Checkbox, Link } from '@pubsweet/ui'
import { Field } from 'formik'

import {
  SubmitButton,
  TextField,
  FormWrapper,
  SuccessText,
} from '../../components/FormElements/'

const RemeberMeWrapper = styled.div`
  display: flex;
  flex-direction: row;
  margin-bottom: calc(8px * 2);
  span,
  a {
    font-size: 12pt;
    color: ${th('fontColor')};
    font-style: normal;
    text-decoration: none;
  }
`
// TODO: change ckeckbox to tick
const RemeberMeCheckbox = styled(Checkbox)`
  flex-grow: 1;
`

const NoAccountNote = styled.p`
  margin-bottom: 0;
  color: ${th('fontColor')};
`

const UsernameInput = props => (
  <TextField {...props} label="Username" {...props.field} />
)
const PasswordInput = props => (
  <TextField {...props} {...props.field} label="Password" type="password" />
)
const RememberMeInput = props => (
  <RemeberMeCheckbox {...props.field} {...props} label="Remember me" />
)

const LoginForm = ({
  handleSubmit,
  errors,
  touched,
  isValid,
  status,
  redirectLink,
}) => {
  const [rememberMe, setRememberMe] = useState({ checked: false })
  return redirectLink ? (
    <Redirect to={redirectLink} />
  ) : (
    <FormWrapper>
      <form onSubmit={handleSubmit}>
        <Field
          component={UsernameInput}
          error={errors.username}
          name="username"
          touched={touched}
        />
        <Field
          component={PasswordInput}
          error={errors.password}
          name="password"
          touched={touched}
        />
        <RemeberMeWrapper>
          <Field
            checked={rememberMe.checked}
            component={RememberMeInput}
            name="remember"
            onChange={event => {
              setRememberMe({ checked: event.target.checked })
            }}
            value={rememberMe.checked}
          />
          <Link to="/">Forgot password ?</Link>
        </RemeberMeWrapper>
        {status && status.error && <ErrorText>{status.error}</ErrorText>}
        <SubmitButton
          disabled={!isValid}
          label="Log in"
          primary
          type="submit"
        />
      </form>
      <NoAccountNote>
        No account yet? <Link to="/signup">Register</Link>
      </NoAccountNote>
    </FormWrapper>
  )
}

export default LoginForm
