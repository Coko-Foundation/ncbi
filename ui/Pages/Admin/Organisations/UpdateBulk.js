/* eslint-disable no-debugger */
/* eslint-disable react/prop-types */
import React, { useState } from 'react'
import { useMutation } from '@apollo/react-hooks'
import { getOperationName } from 'apollo-utilities'

import query from '../graphql'
import {
  SelectInformation,
  UpdateConfirmation,
  Dropdown,
} from '../../../components'

export default ({ selectedRows = [], setSelectedRows }) => {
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
        dataTestId="bulk-update-agreement"
        direction="up"
        itemsList={options}
        primary
        size="small"
        value={agreement || false}
      >
        Agreement
      </Dropdown>

      {selectedRows.length ? (
        <UpdateConfirmation
          confirmAction={() => {
            const selectedAll = selectedRows.includes('all')
            if (selectedAll) {
              checkAll({
                refetchQueries: [getOperationName(query.GET_ORGANISATIONS)],
                variables: {
                  action: 'UPDATE',
                  input: {
                    agreement,
                  },
                },
              }).then(() => {
                setSelectedRows([])
                setIsOpen(false)
              })
            } else {
              updateOrg({
                refetchQueries: [getOperationName(query.GET_ORGANISATIONS)],
                variables: {
                  input: selectedRows.map(id => ({
                    agreement,
                    id,
                  })),
                },
              }).then(() => {
                setSelectedRows([])
                setIsOpen(false)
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
