/* eslint-disable react/jsx-props-no-spreading */
/* eslint-disable react/prop-types */
import React, { useState, useEffect, useContext } from 'react'
import styled from 'styled-components'
import { th } from '@pubsweet/ui-toolkit'

import { Field, withFormik } from 'formik'
import { useLazyQuery } from '@apollo/react-hooks'
import ConstantsContext from '../../../../app/constantsContext'
import query from '../../Admin/graphql'
import {
  IconButton,
  TextFieldComponent,
  SelectComponent,
} from '../../../components'

const OrgSelection = styled.div`
  display: flex;
  flex-direction: column;
  margin-bottom: calc(${th('gridUnit')} * 3);

  label {
    text-align: start;
  }
`
const Label = styled.label`
  font-weight: ${props => (props.strong ? '600' : '400')};
`
const Inline = styled.div`
  display: flex;
  flex-direction: row;
`
const NoteWrapper = styled.div`
  margin-bottom: calc(${th('gridUnit')} * 2);
`

const FunderContainer = styled.div`
  display: ${props => (props.show ? 'block' : 'none')};
`
const OrganisationInput = ({ getOrganisations, ...props }) => (
  <OrgSelection>
    <Label strong>Select the organization</Label>
    <SelectComponent {...props} />
  </OrgSelection>
)

const Basic = ({ handleSubmit, errors, status, ...props }) => {
  const [getOrganisations, { data }] = useLazyQuery(query.GET_ORGANISATIONS)
  const [funderOrg, setFunderOrg] = useState(false)
  const { s } = useContext(ConstantsContext)
  const { funderNotes } = { ...props }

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
    <form onSubmit={handleSubmit}>
      <Field
        cacheOptions
        className="basic-single"
        classNamePrefix="select"
        component={OrganisationInput}
        defaultOptions
        isClearable
        label="Select the organisation"
        name="organisation"
        onChange={e => {
          if (e.orgType === 'Funder') {
            setFunderOrg(true)
          } else {
            setFunderOrg(false)
          }
        }}
        options={
          (data &&
            data.getOrganisations &&
            data.getOrganisations.results.map(({ id, name, type }) => ({
              label: name,
              value: id,
              orgType: type,
            }))) ||
          []
        }
        placeholder=""
      />

      <FunderContainer show={funderOrg}>
        <NoteWrapper>
          <Label strong>{funderNotes}</Label>
        </NoteWrapper>
        <Field component={TextFieldComponent} label="Number" name="number" />

        <Field
          component={TextFieldComponent}
          label="Awardee affiliation"
          name="affiliation"
        />

        <Field
          component={TextFieldComponent}
          label="Awardee first name"
          name="firstName"
        />

        <Field
          component={TextFieldComponent}
          label="Awardee last name"
          name="lastName"
        />

        <Inline>
          <IconButton
            data-test-id="search-affiliation"
            onClick={() => {}}
            primary
          >
            {s('form.search')}
          </IconButton>

          <IconButton
            data-test-id="clear-affiliation"
            onClick={() => {}}
            outlined
          >
            {s('form.clear')}
          </IconButton>
        </Inline>
      </FunderContainer>
    </form>
  )
}

const AccessForm = withFormik({
  handleSubmit: (values, { setSubmitting }) => {
    setSubmitting(false)
  },
  mapPropsToValues: ({ values }) => ({}),
  validate: values => {
    const errors = {}
    return errors
  },
})(Basic)
export default AccessForm
