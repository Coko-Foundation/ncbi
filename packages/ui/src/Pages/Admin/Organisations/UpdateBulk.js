/* eslint-disable no-debugger */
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

export default ({ refetchData, selectedRows = [], setSelectedRows }) => {
  const [modalIsOpen, setIsOpen] = useState(false)
  const [agreement, setagreementStatus] = useState(false)
  const [updateOrg] = useMutation(query.UPDATE_ORGANISATION)
  const [checkAll] = useMutation(query.CHECKALL_ORGANISATION)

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
    <div>
      <Dropdown
        direction="up"
        itemsList={options}
        primary
        size="small"
        value={agreement || false}
        size="small"
      >
        Agreement
      </Dropdown>

      {selectedRows.length ? (
        <UpdateConfirmation
          confirmAction={() => {
            const selectedAll = selectedRows.includes('all')
            if (selectedAll) {
              checkAll({
                variables: {
                  action: 'UPDATE',
                  input: {
                    agreement,
                  },
                },
              }).then(() => {
                setSelectedRows([])
                setIsOpen(false)
                refetchData(uuidv4())
              })
            } else {
              updateOrg({
                variables: {
                  input: selectedRows.map(id => ({
                    agreement,
                    id,
                  })),
                },
              }).then(() => {
                setSelectedRows([])
                setIsOpen(false)
                refetchData(uuidv4())
              })
            }
          }}
          modalIsOpen={modalIsOpen}
          setIsOpen={setIsOpen}
          title="Are you sure you want to update these organizations? "
        />
      ) : (
        <SelectInformation modalIsOpen={modalIsOpen} setIsOpen={setIsOpen} />
      )}
    </div>
  )
}
