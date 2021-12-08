/* eslint-disable no-console */

import React, { useRef } from 'react'
// import { lorem } from 'faker'

import CollectionMetadataForm from '../../ui/Pages/Collectionmanager/Form/CollectionMetaForm'

const fakeOptions = [
  {
    value: 'this',
    label: 'This',
  },
  {
    value: 'other',
    label: 'Other',
  },
]

const submitFn = values => console.log(values)

const initialFormValues = {
  sourceType: 'Collection',
}

export const Base = args => (
  <CollectionMetadataForm
    coverAcceptedFileTypes="image/*"
    initialFormValues={initialFormValues}
    onSubmit={submitFn}
    showSubmitButton
    {...args}
  />
)

Base.args = {
  isFundedCollection: false,
  isSaving: false,
}

export const TriggerFromOutsideForm = () => {
  const formRef = useRef(null)

  const triggerSubmit = () => {
    formRef.current.onSubmit()
  }

  return (
    <>
      <CollectionMetadataForm
        coverAcceptedFileTypes="image/*"
        initialFormValues={initialFormValues}
        licenseTypeOptions={fakeOptions}
        onSubmit={submitFn}
      />

      <button onClick={triggerSubmit} type="submit">
        Trigger submit
      </button>
    </>
  )
}

export default {
  component: CollectionMetadataForm,
  title: 'Collection/Metadata Form',
}
