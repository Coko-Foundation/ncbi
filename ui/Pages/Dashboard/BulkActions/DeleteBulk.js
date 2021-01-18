/* eslint-disable no-debugger */
/* eslint-disable react/prop-types */
import React, { useState } from 'react'
import { useMutation } from '@apollo/client'
import { getOperationName } from '@apollo/client/utilities'
// import styled from 'styled-components'
// import { th } from '@pubsweet/ui-toolkit'

import query from '../graphql'
import {
  DeleteConfirmation,
  SelectInformation,
  IconButton,
  Notification,
} from '../../../components'

export default ({ selectedRows, setSelectedRows }) => {
  const [modalIsOpen, setIsOpen] = useState(false)
  const [ErrorMutation, setErrorMutation] = useState(false)

  const [deleteMutation, { error }] = useMutation(query.DELETE_BOOKS)
  const [checkAll] = useMutation(query.CHECKALL_BOOK)

  React.useEffect(() => {
    // eslint-disable-next-line no-unused-expressions
    error ? setErrorMutation(error) : setErrorMutation(null)
  }, [modalIsOpen])

  if (ErrorMutation) {
    setErrorMutation(null)
    return Notification({
      message: 'Books can`t be deleted',
      type: 'danger',
    })
  }

  return (
    <div>
      <IconButton
        danger
        data-test-id="delete-bulk"
        icon="trash"
        onClick={e => {
          setIsOpen(true)
        }}
        outlined
      />

      {selectedRows.length ? (
        <DeleteConfirmation
          confirmAction={async () => {
            const selectedAll = selectedRows.includes('all')

            if (selectedAll) {
              checkAll({
                refetchQueries: [getOperationName(query.GET_DASHBOARD)],
                variables: {
                  action: 'DELETE',
                },
              }).then(() => {
                setSelectedRows([])
                setIsOpen(false)
              })
            }

            deleteMutation({
              refetchQueries: [getOperationName(query.GET_DASHBOARD)],
              variables: { id: selectedRows },
            }).finally(() => {
              setSelectedRows([])
              setIsOpen(false)
            })
          }}
          modalIsOpen={modalIsOpen}
          setIsOpen={setIsOpen}
          title="Are you sure you want to delete books?"
        />
      ) : (
        <SelectInformation modalIsOpen={modalIsOpen} setIsOpen={setIsOpen} />
      )}
    </div>
  )
}
