/* eslint-disable react/prop-types */
import React, { useState } from 'react'
import { useMutation } from '@apollo/react-hooks'
import { getOperationName } from 'apollo-utilities'
import styled from 'styled-components'
import { Icon } from '@pubsweet/ui'

import query from '../graphql'

import {
  Notification,
  DeleteConfirmation,
  SelectInformation,
} from '../../../components'
// import { SelectInformation } from './Modals'

const ActionIcon = styled(Icon)`
  padding: 5px 5px;
  vertical-align: text-top;
  background: #e76218;
  cursor: pointer;
  border-radius: 3px;
`

export default ({ selectedRows, setSelectedRows }) => {
  const [modalIsOpen, setIsOpen] = useState(false)

  const [deleteOrg, { error }] = useMutation(query.DELETE_ORGANISATION)
  const [checkAll] = useMutation(query.CHECKALL_ORGANISATION)

  return (
    <div>
      <ActionIcon
        color="#fff"
        icon="trash"
        onClick={e => {
          setIsOpen(true)
        }}
        primary
      >
        trash
      </ActionIcon>
      {selectedRows.length ? (
        <DeleteConfirmation
          confirmAction={() => {
            const selectedAll = selectedRows.includes('all')
            if (selectedAll) {
              checkAll({
                refetchQueries: [getOperationName(query.GET_ORGANISATIONS)],
                variables: {
                  action: 'DELETE',
                },
              }).then(() => {
                setSelectedRows([])
                setIsOpen(false)
                Notification({ message: 'All organisations were deleted' })
              })
            } else {
              deleteOrg({
                refetchQueries: [getOperationName(query.GET_ORGANISATIONS)],
                variables: { id: selectedRows },
              }).then(() => {
                setSelectedRows([])
                setIsOpen(false)
                Notification({ message: 'Organisations were deleted' })
              })
            }
          }}
          modalIsOpen={modalIsOpen}
          setIsOpen={setIsOpen}
          title="Are you sure you want to delete organizations?"
        />
      ) : (
        <SelectInformation modalIsOpen={modalIsOpen} setIsOpen={setIsOpen} />
      )}
    </div>
  )
}
