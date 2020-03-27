/* eslint-disable react/prop-types */
import React, { useState } from 'react'
import { useMutation } from '@apollo/react-hooks'
// import { Menu } from '@pubsweet/ui'
import { v4 as uuidv4 } from 'uuid'

import query from '../graphql'
import {
  SelectInformation,
  UpdateConfirmation,
  Dropdown,
} from '../../../components'

export default ({ refetchData, selectedRows = [] }) => {
  const [modalIsOpen, setIsOpen] = useState(false)
  const [agreement, setagreementStatus] = useState(false)
  const [updateOrg] = useMutation(query.UPDATE_ORGANISATION)

  const options = [
    {
      title: 'Signed',
      value: true,
      onClick: e => {
        setagreementStatus(true)
        setIsOpen(true)
      },
    },
    {
      title: 'Pending',
      value: false,
      onClick: e => {
        setagreementStatus(false)
        setIsOpen(true)
      },
    },
  ]

  return (
    <>
      <Dropdown
        itemsList={options}
        primary
        value={agreement || false}
        direction="up"
      >
        Agreement
      </Dropdown>

      {selectedRows.length ? (
        <UpdateConfirmation
          title="Are you sure you want to update these organizations? "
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
        />
      ) : (
        <SelectInformation modalIsOpen={modalIsOpen} setIsOpen={setIsOpen} />
      )}
    </>
  )
}
