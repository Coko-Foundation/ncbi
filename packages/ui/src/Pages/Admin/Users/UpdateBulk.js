/* eslint-disable react/prop-types */
import React, { useState } from 'react'
import { useMutation } from '@apollo/react-hooks'
import { Menu } from '@pubsweet/ui'
import { v4 as uuidv4 } from 'uuid'

import query from '../graphql'
import { SelectInformation, UpdateConfirmation } from '../../../components'

export default ({ refetchData, selectedRows = [] }) => {
  const [modalIsOpen, setIsOpen] = useState(false)
  const [agreement, setagreementStatus] = useState(false)
  const [updateOrg] = useMutation(query.UPDATE_ORGANISATION)

  const options = [
    { label: 'Accept', value: true },
    { label: 'Reject', value: false },
  ]

  return (
    <>
      <Menu
        onChange={e => {
          setagreementStatus(e)
          setIsOpen(true)
        }}
        options={options}
        placeholder="Acccept User"
        value={agreement || false}
      />
      {selectedRows.length ? (
        <UpdateConfirmation
          confirmAction={() => {
            updateOrg({
              variables: {
                input: selectedRows.map(id => ({
                  agreement,
                  id,
                })),
              },
            }).then(() => {
              setIsOpen(false)
              refetchData(uuidv4())
            })
          }}
          modalIsOpen={modalIsOpen}
          setIsOpen={setIsOpen}
          title="Are you sure you want to update these users? "
        />
      ) : (
        <SelectInformation modalIsOpen={modalIsOpen} setIsOpen={setIsOpen} />
      )}
    </>
  )
}
