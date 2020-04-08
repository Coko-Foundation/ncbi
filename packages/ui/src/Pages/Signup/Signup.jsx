/* eslint-disable jsx-a11y/label-has-for */
/* eslint-disable react/prop-types */
import React, { useEffect } from 'react'
import { Field } from 'formik'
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

const FormContainer = styled.div`
  ${override('Login.FormContainer')};
`

const SuccessText = styled.div`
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

const Logo = styled.div`
  width: 100%;
  max-width: 100px;
  margin: 0 auto;
  ${override('Login.Logo')};
`
Logo.displayName = 'Logo'

const UsernameInput = props => (
  <TextField label="Username" {...props.field} placeholder="Username" />
)

const GivenameInput = props => (
  <TextField label="Givename" {...props.field} placeholder="Givename" />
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
  form: { setFieldValue },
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
          selected.map(select => select.value),
        )
      }}
      onInputChange={value =>
        getOrganisations({
          variables: {
            input: {
              skip: 0,
              take: -1,
              search: {
                criteria: [{ field: 'name', operator: { contains: value } }],
              },
            },
          },
        })
      }
      options={options}
    />
  </OrgSelection>
)

const Signup = ({ handleSubmit, status, logo = null }) => {
  const [getOrganisations, { data }] = useLazyQuery(query.GET_ORGANISATIONS)

  useEffect(() => {
    getOrganisations()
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

        {status && status.success && (
          <SuccessText>{status.success}</SuccessText>
        )}
        {status && status.error && <ErrorText>{status.error}</ErrorText>}

        <form onSubmit={handleSubmit}>
          <Field component={GivenameInput} name="givenName" />
          <Field component={SurnameInput} name="surname" />
          <Field component={UsernameInput} name="username" />
          <Field component={EmailInput} name="email" />
          <Field component={PasswordInput} label="Password" name="password" />
          <Field
            component={PasswordInput}
            label="Confirm Password"
            name="confirmpassword"
          />

          <Field
            component={OrganisationInput}
            getOrganisations={getOrganisations}
            name="organisations"
            options={
              data &&
              data.getOrganisations &&
              data.getOrganisations.results.map(({ id, name }) => ({
                value: id,
                label: name,
              }))
            }
          />
          <Button primary type="submit">
            Sign up
          </Button>
        </form>

        <p>
          Already have an account? <Link to="/login">Login</Link>
        </p>
      </FormContainer>
    </CenteredColumn>
  )
}

export default Signup
