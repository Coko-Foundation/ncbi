/* eslint-disable no-debugger */
/* eslint-disable prettier/prettier */
/* eslint-disable react/prop-types */
import React, { useState } from 'react'
import { Button } from '@pubsweet/ui'
import { FormOrganisation } from './Form'

const EditOrganisation = () => {
  const [validationAction, setValidationAction] = useState()

  const setValidationActionWrapper = action => {
    if (!validationAction) {
      setValidationAction(() => () => action())
    }
  }

  //   console.log(this.props.match.params.organisationId)

  const save = () => {
    validationAction()
  }

  return (
    <>
      <FormOrganisation
        setValidationAction={setValidationActionWrapper}
        submitFn={values => {
          EditOrganisation({ variables: { input: values } })
        }}
      />

      <Button onClick={save} primary>
        Save
      </Button>
      <Button>Cancel</Button>
    </>
  )
}

export default EditOrganisation
