/* eslint-disable no-debugger */
/* eslint-disable jsx-a11y/label-has-for */
/* eslint-disable react/prop-types */
import React, { useEffect } from 'react'
import { Field, ErrorMessage } from 'formik'
import { useLazyQuery } from '@apollo/react-hooks'
import { override } from '@pubsweet/ui-toolkit'
import Select from 'react-select'
import styled from 'styled-components'
import {
  CenteredColumn,
  Link,
  H1,
  ErrorText,
  Button,
  TextField,
} from '@pubsweet/ui'

import query from '../Admin/graphql'
import userquery from './graphql/mutations'

const FormContainer = styled.div`
  ${override('Login.FormContainer')};
`

const SuccessText = styled.div`
  margin-top: 20px;
  color: ${props => props.theme.colorSuccess};
`

const OrgSelection = styled.div`
  display: flex;
  flex-direction: column;
  margin-bottom: calc(8px * 3);
  label {
    padding-bottom: calc(8px * 3);
  }
`

const StyledSelect = styled(Select)`
  height: calc(8px * 8);
`

const StyledErrorMessage = styled(ErrorMessage)`
  margin-bottom: calc(8px * 3);
`

const Logo = styled.div`
  width: 100%;
  max-width: 100px;
  margin: 0 auto;
  ${override('Login.Logo')};
`
Logo.displayName = 'Logo'

const UsernameInput = ({ form: { setTouched, touched }, field, checkUser }) => (
  <TextField
    label="Username"
    {...field}
    onBlur={event => {
      setTouched({ ...touched, username: true })
      checkUser({ variables: { search: event.target.value } })
    }}
    placeholder="Username"
  />
)

const GivenameInput = props => (
  <TextField label="Give name" {...props.field} placeholder="Given name" />
)

const SurnameInput = props => (
  <TextField label="Surname" {...props.field} placeholder="Surname" />
)

const EmailInput = props => (
  <TextField label="Email" {...props.field} placeholder="Email" type="email" />
)

const PasswordInput = props => (
  <TextField
    {...props.field}
    label={props.label}
    placeholder="Password"
    type="password"
  />
)

const OrganisationInput = ({
  form: { setFieldValue, validateField, touched, setTouched },
  options,
  getOrganisations,
}) => (
  <OrgSelection>
    <label>Select Organization</label>
    <StyledSelect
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
      placeholder="Type your organization"
    />
  </OrgSelection>
)

const Signup = ({
  handleSubmit,
  errors,
  isValid,
  status,
  logo = null,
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
    <CenteredColumn small>
      {logo && (
        <Logo>
          <img alt="pubsweet-logo" src={`${logo}`} />
        </Logo>
      )}
      <FormContainer>
        <H1>Sign up</H1>

        <form onSubmit={handleSubmit}>
          <Field component={GivenameInput} name="givenName" />
          {errors.givenName && (
            <StyledErrorMessage component={ErrorText} name="givenName" />
          )}
          <Field component={SurnameInput} name="surname" />
          {errors.surname && (
            <StyledErrorMessage component={ErrorText} name="surname" />
          )}
          <Field
            checkUser={checkUser}
            component={UsernameInput}
            name="username"
          />
          {errors.username && (
            <StyledErrorMessage component={ErrorText} name="username" />
          )}
          <Field component={EmailInput} name="email" />
          {errors.email && (
            <StyledErrorMessage component={ErrorText} name="email" />
          )}
          <Field component={PasswordInput} label="Password" name="password" />
          {errors.password && (
            <StyledErrorMessage component={ErrorText} name="password" />
          )}
          <Field
            component={PasswordInput}
            label="Confirm Password"
            name="confirmpassword"
          />
          {errors.confirmpassword && (
            <StyledErrorMessage component={ErrorText} name="confirmpassword" />
          )}

          <Field
            component={OrganisationInput}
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
          />
          {errors.organisations && (
            <StyledErrorMessage component={ErrorText} name="organisations" />
          )}
          <Button disabled={!isValid} primary type="submit">
            Sign up
          </Button>
          <br />
          {status && status.success && (
            <SuccessText>{status.success}</SuccessText>
          )}
          {status && status.error && <ErrorText>{status.error}</ErrorText>}
        </form>

        <p>
          Already have an account? <Link to="/login">Login</Link>
        </p>
      </FormContainer>
    </CenteredColumn>
  )
}

export default Signup
