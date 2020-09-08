/* eslint-disable react/prop-types */
import React, { useState } from 'react'
import { Redirect } from 'react-router-dom'
import styled from 'styled-components'
import { th } from '@pubsweet/ui-toolkit'
import { ErrorText, Checkbox, Link } from '@pubsweet/ui'
import { Field, ErrorMessage } from 'formik'

import {
  SubmitButton,
  TextField,
  FormWrapper,
} from '../../components/FormElements/'

const StyledErrorMessage = styled(ErrorMessage)`
  margin-bottom: calc(${th('gridUnit')} * 3);
`

const LoginTextField = styled(TextField)`
  > label {
    text-align: start;
    font-size: 12pt;
    color: ${th('fontColor')};
    margin-bottom: 4px;
  }
  > input {
    border: 1px solid grey;
    padding: 8px;
    line-height: 0;
    font-size: 12pt;
    color: ${th('fontColor')};
    border: 1px solid #aeb0b5;
    box-sizing: border-box;
    border-radius: 2px;
    height: 36px;
  }
`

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
  <LoginTextField label="Username" {...props.field} />
)
const PasswordInput = props => (
  <LoginTextField {...props.field} label="Password" type="password" />
)
const RememberMeInput = props => (
  <RemeberMeCheckbox {...props.field} {...props} label="Remember me" />
)

const LoginForm = ({ errors, handleSubmit, redirectLink, isValid }) => {
  const [rememberMe, setRememberMe] = useState({ checked: false })
  return redirectLink ? (
    <Redirect to={redirectLink} />
  ) : (
    <FormWrapper>
      <form onSubmit={handleSubmit}>
        <Field component={UsernameInput} name="username" />
        {errors.username && (
          <StyledErrorMessage component={ErrorText} name="username" />
        )}
        <Field component={PasswordInput} name="password" />
        {errors.password && (
          <StyledErrorMessage component={ErrorText} name="password" />
        )}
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
        <SubmitButton
          disabled={!isValid}
          label="Log In"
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
