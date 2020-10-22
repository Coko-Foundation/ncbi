/* eslint-disable react/prop-types */
import React, { useState } from 'react'
import styled from 'styled-components'
import { Button } from '@pubsweet/ui'
import { th } from '@pubsweet/ui-toolkit'
import { SelectInformation, UpdateConfirmation } from '../../components'

const OutlinedButton = styled(Button)`
  color: ${th('colorPrimary')};
  border: ${th('borderWidth')} ${th('borderStyle')} ${th('colorWhite')};
  border-radius: ${th('borderRadius')};
  background: transparent;
  margin: 0 10px;
  padding: 0 ${th('gridUnit')};
  color: ${th('colorWhite')};
  &:hover {
    background: transparent;
  }
  &:focus {
    background: transparent;
  }
`

export default ({ refetchData, selectedRows = [] }) => {
  const [modalIsOpen, setIsOpen] = useState(false)

  return (
    <>
      <OutlinedButton
        onClick={e => {
          // setAgreementStatus(true)
          // setIsOpen(true)
        }}
        primary
      >
        {' '}
        Organization access
      </OutlinedButton>

      {selectedRows.length ? (
        <UpdateConfirmation
          // confirmAction={() => {
          //   updateOrg({
          //     variables: {
          //       input: selectedRows.map(id => ({
          //         agreement,
          //         id,
          //       })),
          //     },
          //   }).then(() => {
          //     refetchData(uuidv4())
          //   })
          //   setIsOpen(false)
          // }}
          modalIsOpen={modalIsOpen}
          setIsOpen={setIsOpen}
          title="Are you sure ? "
        />
      ) : (
        <SelectInformation modalIsOpen={modalIsOpen} setIsOpen={setIsOpen} />
      )}
    </>
  )
}
