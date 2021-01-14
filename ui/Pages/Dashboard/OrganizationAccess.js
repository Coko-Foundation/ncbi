/* eslint-disable react/prop-types */
import React, { useState } from 'react'
import styled from 'styled-components'
import { Button } from '@pubsweet/ui'
import { th } from '@pubsweet/ui-toolkit'
import { AccessModal } from './Organization'

const OutlinedButton = styled(Button)`
  background: transparent;
  border: ${th('borderWidth')} ${th('borderStyle')} ${th('colorWhite')};
  border-radius: ${th('borderRadius')};
  color: ${th('colorWhite')};
  margin: 0 10px;
  padding: 0 ${th('gridUnit')};

  &:hover {
    background: transparent;
  }

  &:focus {
    background: transparent;
  }
`

export default ({ currentUser }) => {
  const [modalIsOpen, setIsOpen] = useState(false)

  return (
    <>
      <OutlinedButton
        data-test-id="organizationaccess"
        onClick={e => {
          setIsOpen(true)
        }}
        primary
      >
        Organization access
      </OutlinedButton>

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
