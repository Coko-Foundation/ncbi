/* eslint-disable react/prop-types */
import React, { useState } from 'react'
import { Redirect } from 'react-router-dom'
import styled from 'styled-components'
import { th } from '@pubsweet/ui-toolkit'
import { ErrorText, Link, Button } from '@pubsweet/ui'
import { Field } from 'formik'

import { FormWrapper } from '../../components/FormElements/'

import { TextFieldComponent, CheckBoxComponent } from '../../components'

const RemeberMeWrapper = styled.div`
  display: flex;
  flex-direction: row;
  margin-bottom: calc(${th('gridUnit')} * 2);
  span,
  a {
    font-size: 12pt;
    color: ${th('colorText')};
    font-style: normal;
    text-decoration: none;
  }
`
// TODO: change ckeckbox to tick
const RemeberMeCheckbox = styled(CheckBoxComponent)`
  flex-grow: 1;
`

const NoAccountNote = styled.p`
  margin-bottom: 0;
  color: ${th('colorText')};
`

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
          autoFocus
          component={TextFieldComponent}
          label="Username"
          name="username"
        />
        <Field
          component={TextFieldComponent}
          label="Password"
          name="password"
          type="password"
        />
        <RemeberMeWrapper>
          <Field
            checked={rememberMe.checked}
            component={RememberMeInput}
            name="remember"
            onChange={event => {
              setRememberMe({ checked: event.target.checked })
            }}
            // value={rememberMe.checked}
          />
          <Link to="/">Forgot password ?</Link>
        </RemeberMeWrapper>
        {status && status.error && <ErrorText>{status.error}</ErrorText>}
        <Button disabled={!isValid} fullWidth primary submit type="submit">
          Log in
        </Button>
      </form>
      <NoAccountNote>
        No account yet? <Link to="/signup">Register</Link>
      </NoAccountNote>
    </FormWrapper>
  )
}

export default LoginForm
