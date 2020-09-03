/* eslint-disable react/prop-types */
import React, { useEffect } from 'react'
import styled from 'styled-components'
import { th } from '@pubsweet/ui-toolkit'
import { CenteredColumn, Link, ErrorText } from '@pubsweet/ui'
import { Field } from 'formik'
import { useLazyQuery } from '@apollo/react-hooks'
import query from '../Admin/graphql'
import userquery from './graphql/mutations'

import {
  SubmitButton,
  TextField,
  SelectField,
} from '../../components/FormElements/'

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
    max-width: 100%;
    padding: calc(${th('gridUnit')} * 4) calc(${th('gridUnit')} * 6);
    margin-top: calc(${th('gridUnit')} * 2);
  }
`

const StyledColumn = styled(CenteredColumn)`
  max-width: 80%;
  width: 600px;
  margin: calc(${th('gridUnit')} * 4) auto;
  @media ${Device.tablet} {
    margin: calc(${th('gridUnit')} * 8) auto;
    max-width: 100%;
  }
`

const Warning = styled.p`
  color: #ff2d1a;
  @media ${Device.tablet} {
    display: none;
  }
`

const FormNotes = styled.div`
  margin-bottom: 0;
  margin-top: 12px;
  display: flex;
  color: #212121;
`
const RegisterNcbi = styled.div`
  text-align: left;
  > a {
    color: #205493;
  }
`
const Login = styled.div`
  text-align: right;
  flex-grow: 1;
  > a {
    color: #205493;
  }
`
const OrgSelection = styled.div`
  display: flex;
  flex-direction: column;
  margin-bottom: calc(8px * 3);
  label {
    text-align: start;
  }
`
const SuccessText = styled.div`
  margin-top: 20px;
  color: ${props => props.theme.colorSuccess};
`

const Label = styled.label``

const NameInput = props => (
  <TextField label="Given name" {...props} {...props.field} />
)
const SurnameInput = props => (
  <TextField {...props} label="Surname" {...props.field} />
)
const UsernameInput = ({
  form: { setFieldValue, validateField, touched, setTouched },
  field,
  error,
  checkUser,
}) => (
  <TextField
    {...field}
    error={error}
    label="Username"
    onBlur={event => {
      setTouched({ ...touched, username: true })
      checkUser({ variables: { search: event.target.value } })
    }}
  />
)
const EmailInput = props => (
  <TextField {...props} label="Email" {...props.field} />
)
const PasswordInput = props => (
  <TextField {...props} {...props.field} label="Password" type="password" />
)
const ConfirmPasswordInput = props => (
  <TextField
    {...props}
    {...props.field}
    label="Confirm Password"
    type="password"
  />
)
const OrganisationInput = ({
  form: { setFieldValue, validateField, touched, setTouched },
  options,
  getOrganisations,
}) => (
  <OrgSelection>
    <Label>Select Organization</Label>
    <SelectField
      cacheOptions
      className="basic-single"
      classNamePrefix="select"
      defaultOptions
      isClearable
      isMulti
      name="search"
      onChange={selected => {
        setFieldValue(
          'organisations',
          (selected || []).map(select => select.value),
        )
      }}
      onInputChange={value =>
        getOrganisations({
          variables: {
            input: {
              search: {
                criteria: [{ field: 'name', operator: { contains: value } }],
              },
              skip: 0,
              take: -1,
            },
          },
        })
      }
      onMenuClose={() => {
        setTouched({ ...touched, organisations: true })
        validateField('organisations')
      }}
      options={options}
      placeholder=""
    />
  </OrgSelection>
)

const InlineInputs = styled.div`
  display: flex;
  flex-direction: row;
  > div {
    width: 50%;
  }
`

const SignupForm = ({
  handleSubmit,
  errors,
  touched,
  isValid,
  status,
  setFieldValue,
}) => {
  const [getOrganisations, { data }] = useLazyQuery(query.GET_ORGANISATIONS)
  const [checkUser] = useLazyQuery(userquery.CHECK_USER, {
    onCompleted: res => {
      setFieldValue('validUsername', !res.checkUser)
    },
  })

  useEffect(() => {
    getOrganisations({
      variables: {
        input: {
          skip: 0,
          take: 10,
        },
      },
    })
  }, [])

  return (
    <Container>
      <StyledColumn>
        <Logo alt="Logo" src={FormLogo} />
        <Warning>This the tool is not suitable for mobile use !</Warning>
        <FormWrapper>
          <form onSubmit={handleSubmit}>
            <InlineInputs>
              <Field
                component={NameInput}
                error={errors.givenName}
                name="givenName"
                touched={touched}
              />
              <Field
                component={SurnameInput}
                error={errors.surname}
                name="surname"
                touched={touched}
              />
            </InlineInputs>
            <Field
              checkUser={checkUser}
              component={UsernameInput}
              error={errors.username}
              name="username"
              touched={touched}
            />
            <Field
              component={EmailInput}
              error={errors.email}
              name="email"
              touched={touched}
            />
            <Field
              component={PasswordInput}
              error={errors.password}
              name="password"
              touched={touched}
            />
            <Field
              component={ConfirmPasswordInput}
              error={errors.confirmpassword}
              name="confirmpassword"
              touched={touched}
            />
            <Field
              component={OrganisationInput}
              error={errors.organisations}
              getOrganisations={getOrganisations}
              name="organisations"
              options={
                data &&
                data.getOrganisations &&
                data.getOrganisations.results.map(({ id, name }) => ({
                  label: name,
                  value: id,
                }))
              }
              touched={touched}
            />
            {status && status.success && (
              <SuccessText>{status.success}</SuccessText>
            )}
            {status && status.error && <ErrorText>{status.error}</ErrorText>}
            <SubmitButton
              disabled={!isValid}
              label="Register"
              primary
              type="submit"
            />
          </form>
          <FormNotes>
            <RegisterNcbi>
              <Link to="/#">Register with myNCBI</Link>
            </RegisterNcbi>
            <Login>
              Already have an account ? <Link to="/login">Log in</Link>
            </Login>
          </FormNotes>
        </FormWrapper>
      </StyledColumn>
    </Container>
  )
}

export default SignupForm
