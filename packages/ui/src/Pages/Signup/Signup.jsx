/* eslint-disable react/prop-types */
import React from 'react'
import { Field } from 'formik'
import { useLazyQuery } from '@apollo/react-hooks'
import query from '../Admin/graphql'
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
}) => {
  console.log('options')
  return (
    <OrgSelection>
      <label>Select Organisation</label>
      <StyledSelect
        cacheOptions
        defaultOptions
        isClearable
        className="basic-single"
        classNamePrefix="select"
        name="search"
        isMulti
        options={options}
        onChange={selected => {
          setFieldValue(
            'organisations',
            selected.map(select => select.value),
          )
        }}
        onInputChange={value => {
          return getOrganisations({
            variables: {
              input: {
                skip: 0,
                take: -1,
                search: {
                  conjunction: 'and',
                  criteria: { field: 'name', operator: { contains: value } },
                },
              },
            },
          })
        }}
      />
    </OrgSelection>
  )
}

const Signup = ({ values, handleSubmit, status, logo = null }) => {
  const [getOrganisations, { data }] = useLazyQuery(query.GET_ORGANISATIONS)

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
          <Field component={PasswordInput} name="password" label="Password" />
          <Field
            component={PasswordInput}
            name="confirmpassword"
            label="Confirm Password"
          />
          <Field
            component={OrganisationInput}
            getOrganisations={getOrganisations}
            options={
              data &&
              data.getOrganisations &&
              data.getOrganisations.results.map(({ id, name }) => ({
                value: id,
                label: name,
              }))
            }
            name="organisations"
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
