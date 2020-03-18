/* eslint-disable no-debugger */
/* eslint-disable prettier/prettier */
/* eslint-disable react/prop-types */
import React, { useState } from 'react'
import { Button } from '@pubsweet/ui'
import {
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
  // FormOrganisation,
} from '../../../components'
import { FormOrganisation } from './Form'

export default CreateOrganization => ({ hideModal }) => {
  const [validationAction, setValidationAction] = useState()

  const setValidationActionWrapper = action => {
    if (!validationAction) {
      setValidationAction(() => () => action())
    }
  }

  const save = () => {
    validationAction()
    hideModal()
  }

  return (
    <Modal role="dialog">
      <ModalHeader hideModal={hideModal}>New Organization</ModalHeader>
      <ModalBody>
        <FormOrganisation
          setValidationAction={setValidationActionWrapper}
          submitFn={values => {
            CreateOrganization({ variables: { input: values } })
          }}
        />
      </ModalBody>
      <ModalFooter>
        <Button onClick={save} primary>
          Save
        </Button>
        <Button onClick={hideModal}>Cancel</Button>
      </ModalFooter>
    </Modal>
  )
}
