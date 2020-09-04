import React, { useState } from 'react'
import { Redirect } from 'react-router-dom'
import styled from 'styled-components'
import { th } from '@pubsweet/ui-toolkit'
import {
  CenteredColumn,
  ErrorText,
  Button,
  Checkbox,
  TextField,
  Link,
} from '@pubsweet/ui'
import { Field, ErrorMessage } from 'formik'

import FormLogo from '../../../../client/public/form-logo.png'
import Device from '../../common/responsiveDevices'

const Container = styled.div`
  background-color: #f1f1f1;
  display: flex;
  flex-direction: column;
  text-align: center;
`

const Logo = styled.img`
  max-width: 112px;
  position: relative;
  text-align: center;
`

const FormWrapper = styled.div`
  background-color: #fbfbfb;
  text-align: center;
  border-radius: 6px;
  box-shadow: 0 0 10px rgba(0, 0, 0, 0.25);

  @media ${Device.mobileS} {
    max-width: 80%;
    padding: calc(${th('gridUnit')} * 3);
    text-align: center;
    margin: 12px auto;
  }
  @media ${Device.tablet} {
    max-width: 600px;
    padding: calc(${th('gridUnit')} * 4) calc(${th('gridUnit')} * 6);
    margin-top: calc(${th('gridUnit')} * 2);
  }
`

const StyledColumn = styled(CenteredColumn)`
  max-width: 100%;
  margin: calc(${th('gridUnit')} * 4) auto;
  @media ${Device.tablet} {
    margin: calc(${th('gridUnit')} * 8) auto;
  }
`

const Warning = styled.p`
  color: #ff2d1a;
  @media ${Device.tablet} {
    display: none;
  }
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
  background: #ffffff;

  > label {
    text-align: start;
    font-size: 12pt;
    color: #212121;
    margin-bottom: 4px;
  }
  > input {
    border: 1px solid grey;
    padding: 8px;
    line-height: 0;
    font-size: 12pt;
    color: #212121;
    border: 1px solid #aeb0b5;
    box-sizing: border-box;
    box-shadow: 0px 0px 4px rgba(0, 0, 0, 0.25);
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
    color: #212121;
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
  color: #212121;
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
    <Container>
      <StyledColumn>
        <Logo src={FormLogo} alt="Logo" />
        <Warning>This the tool is not suitable for mobile use !</Warning>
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
                }}
                value={rememberMe.checked}
                name="remember"
              />
              <Link to="/">Forgot password ?</Link>
            </RemeberMeWrapper>
            <SubmitButton disabled={!isValid} primary type="submit">
              Log in
            </SubmitButton>
          </form>
          <NoAccountNote>
            No account yet? <Link to="/signup">Register</Link>
          </NoAccountNote>
        </FormWrapper>
      </StyledColumn>
    </Container>
  )
}

export default LoginForm
