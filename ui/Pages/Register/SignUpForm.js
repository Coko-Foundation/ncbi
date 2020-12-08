/* eslint-disable react/prop-types */
import React, { useEffect } from 'react'
import styled from 'styled-components'
import { Link, ErrorText, Button } from '@pubsweet/ui'
import { th } from '@pubsweet/ui-toolkit'
import { Field } from 'formik'
import { useLazyQuery } from '@apollo/client'
import userquery from './graphql'
import query from '../Admin/graphql'

import { FormWrapper, SuccessText } from '../../components/FormElements'

import { TextFieldComponent, SelectComponent } from '../../components'

const FormNotes = styled.div`
  color: ${th('colorText')};
  display: flex;
  margin-bottom: 0;
  margin-top: 12px;
`

const RegisterNcbi = styled.div`
  text-align: left;

  > a {
    color: ${th('colorPrimary')};
  }
`

const Login = styled.div`
  flex-grow: 1;
  text-align: right;

  > a {
    color: ${th('colorPrimary')};
  }
`

const InlineInputs = styled.div`
  display: flex;
  flex-direction: row;

  > div {
    width: 50%;
  }
`

const OrgSelection = styled.div`
  display: flex;
  flex-direction: column;
  margin-bottom: calc(${th('gridUnit')} * 3);

  label {
    text-align: start;
  }
`

const Label = styled.label``

const OrganisationInput = ({ getOrganisations, ...props }) => (
  <OrgSelection>
    <Label>Select Organization</Label>
    <SelectComponent {...props} />
  </OrgSelection>
)

const SignupForm = ({
  handleSubmit,
  errors,
  touched,
  isValid,
  status,
  setFieldValue,
}) => {
  const [checkUser] = useLazyQuery(userquery.CHECK_USER, {
    onCompleted: res => {
      setFieldValue('validUsername', !res.checkUser)
    },
  })

  const [getOrganisations, { data }] = useLazyQuery(query.GET_ORGANISATIONS)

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
  const validateUsername = value => {
    if (value != null) {
      checkUser({ variables: { search: value } })
    }
  }

  return (
    <FormWrapper>
      <form onSubmit={handleSubmit}>
        <InlineInputs>
          <Field
            component={TextFieldComponent}
            label="Given name"
            name="givenName"
          />
          <Field
            component={TextFieldComponent}
            label="Surname"
            name="surname"
          />
        </InlineInputs>
        <Field
          component={TextFieldComponent}
          label="Username"
          name="username"
          validate={validateUsername}
        />
        <Field component={TextFieldComponent} label="Email" name="email" />
        <Field
          component={TextFieldComponent}
          label="Password"
          name="password"
          type="password"
        />
        <Field
          component={TextFieldComponent}
          label="Confirm Password"
          name="confirmpassword"
          type="password"
        />
        <Field
          cacheOptions
          className="basic-single"
          classNamePrefix="select"
          component={OrganisationInput}
          defaultOptions
          isClearable
          label="Organisation"
          multiple
          name="organisations"
          onInputChange={value =>
            getOrganisations({
              variables: {
                input: {
                  search: {
                    criteria: [
                      { field: 'name', operator: { contains: value } },
                    ],
                  },
                  skip: 0,
                  take: -1,
                },
              },
            })
          }
          options={
            (data &&
              data.getOrganisations &&
              data.getOrganisations.results.map(({ id, name }) => ({
                label: name,
                value: id,
              }))) ||
            []
          }
          placeholder=""
        />
        {status && status.success && (
          <SuccessText>{status.success}</SuccessText>
        )}
        {status && status.error && <ErrorText>{status.error}</ErrorText>}
        <Button
          disabled={!isValid}
          fullWidth
          label="Register"
          primary
          type="submit"
        >
          Register
        </Button>
      </form>
      <FormNotes>
        <RegisterNcbi>
          <Link to="/loginNcbi">Register with myNCBI</Link>
        </RegisterNcbi>
        <Login>
          Already have an account ? <Link to="/login">Log in</Link>
        </Login>
      </FormNotes>
    </FormWrapper>
  )
}

export default SignupForm
