/* eslint-disable react/prop-types */
import React, { useState } from 'react'
import { Action as ActionButton } from '@pubsweet/ui'

import { AccessModal } from './Organization'

export default ({ currentUser }) => {
  const [modalIsOpen, setIsOpen] = useState(false)

  return (
    <>
      <ActionButton
        data-test-id="organizationaccess"
        onClick={e => {
          setIsOpen(true)
        }}
        outlined
        status="primary"
      >
        Organization access
      </ActionButton>

      <AccessModal
        confirmAction={() => {
          setIsOpen(false)
        }}
        currentUser={currentUser}
        funderNotes="Provide a grant or contract number to verify your association to this funder organization"
        hideModal={() => setIsOpen(false)}
        modalIsOpen={modalIsOpen}
        setIsOpen={setIsOpen}
        title="Organization access"
      />
    </>
  )
}
