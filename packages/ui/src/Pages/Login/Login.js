import React, { useState } from 'react'
import styled from 'styled-components'
import { th } from '@pubsweet/ui-toolkit'
import {
  CenteredColumn,
  Link,
  H1,
  ErrorText,
  Button,
  Checkbox,
  TextField,
} from '@pubsweet/ui'

import { withFormik, Field, ErrorMessage } from 'formik'

const Container = styled.div`
  background-color: gray;
  display: flex;
  flex-direction: column;
  text-align: center;
`

const FormWrapper = styled.div`
  background-color: white;
  text-align: center;
  padding: calc(${th('gridUnit')} * 4);
  padding-bottom: ${th('gridUnit')};
`

const StyledColumn = styled(CenteredColumn)`
  margin: calc(${th('gridUnit')} * 4) auto;
`

const SubmitButton = styled(Button)`
  height: 36px;
  width: 100%;
  font-size: 12pt;
  padding: 0;
  text-transform: none;
`

const StyledErrorMessage = styled(ErrorMessage)`
  margin-bottom: calc(${th('gridUnit')} * 3);
`

const LoginTextField = styled(TextField)`
  > input {
    border: 1px solid grey;
    padding: 8px;
    font-size: 12pt;
    line-height: 0;
    height: 36px;
  }
`

const RemeberMeWrapper = styled.div`
  display: flex;
  flex-direction: row;
  margin-bottom: calc(8px * 2);
  span {
    font-size: 12pt;
  }
  a {
    font-size: 12pt;
    color: #111;
  }
`

const RemeberMeCheckbox = styled(Checkbox)`
  flex-grow: 1;
`

const UsernameInput = props => (
  <LoginTextField {...props.field} placeholder="Username" />
)
const PasswordInput = props => (
  <LoginTextField {...props.field} placeholder="Password" type="password" />
)
const RememberMeInput = props => (
  <RemeberMeCheckbox {...props.field} {...props} label="Remember me" />
)

const LoginForm = ({ handleSubmit, errors, isValid }) => {
  const [rememberMe, setRememberMe] = useState({ checked: false })
  return (
    <Container>
      <StyledColumn>
        <H1>NCBI</H1>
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
                component={RememberMeInput}
                checked={rememberMe.checked}
                onChange={event => {
                  setRememberMe({ checked: event.target.checked })
                  setFieldValue('remember', event.target.checked)
                }}
                value={rememberMe.checked}
                name="remember"
              />
              <a href="/">Forgot password ?</a>
            </RemeberMeWrapper>
            <SubmitButton disabled={!isValid} primary type="submit">
              Log in
            </SubmitButton>
          </form>
          <p>
            No account yet? <a href="/">Register</a>
          </p>
        </FormWrapper>
      </StyledColumn>
    </Container>
  )
}

const Login = withFormik({
  displayName: 'LoginForm',
  handleSubmit: (values, { setSubmitting }) => {
    setTimeout(() => {
      alert(JSON.stringify(values, null, 2))
      setSubmitting(false)
    }, 1000)
  },
  mapPropsToValues: () => ({
    username: '',
    password: '',
    remember: false,
  }),
  validate: values => {
    const errors = {}
    if (!values.username) {
      errors.username = 'Required'
    } else if (values.username.length > 15) {
      errors.username = 'Username is not valid'
    }
    if (!values.password) {
      errors.password = 'Required'
    }
    return errors
  },
})(LoginForm)
export default Login
