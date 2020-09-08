/* eslint-disable react/prop-types */
import React, { useEffect } from 'react'
import styled from 'styled-components'
import { Link, ErrorText } from '@pubsweet/ui'
import { th } from '@pubsweet/ui-toolkit'
import { Field } from 'formik'
import { useLazyQuery } from '@apollo/react-hooks'
import query from '../Admin/graphql'
import userquery from './graphql/mutations'

import {
  SubmitButton,
  TextField,
  SelectField,
  FormWrapper,
} from '../../components/FormElements/'

const FormNotes = styled.div`
  margin-bottom: 0;
  margin-top: 12px;
  display: flex;
  color: ${th('fontColor')};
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
  form: { touched, setTouched },
  field,
  checkUser,
  ...props
}) => (
  <TextField
    {...field}
    error={props.error}
    label="Username"
    onBlur={event => {
      setTouched({ ...touched, username: true })
      checkUser({ variables: { search: event.target.value } })
    }}
    touched={touched}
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
  ...props
}) => (
  <OrgSelection>
    <Label>Select Organization</Label>
    <SelectField
      cacheOptions
      className="basic-single"
      classNamePrefix="select"
      defaultOptions
      error={props.error}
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
      touched={touched}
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
  )
}

export default SignupForm
