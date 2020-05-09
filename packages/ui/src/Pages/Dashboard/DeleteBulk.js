/* eslint-disable no-debugger */
/* eslint-disable react/prop-types */
import React, { useState } from 'react'
import { useMutation } from '@apollo/react-hooks'
import { getOperationName } from 'apollo-utilities'
import styled from 'styled-components'
import { Icon } from '@pubsweet/ui'

import query from './graphql'
import { DeleteConfirmation, SelectInformation } from '../../components'

const ActionIcon = styled(Icon)`
  padding: 5px 5px;
  vertical-align: text-top;
  background: #e76218;
  cursor: pointer;
  margin-left: 10px;
  border-radius: 3px;
  margin-top: 6px;
`

export default ({ selectedRows, setSelectedRows }) => {
  const [modalIsOpen, setIsOpen] = useState(false)

  const [deleteOrg] = useMutation(query.DELETE_BOOKS)
  const [checkAll] = useMutation(query.CHECKALL_BOOK)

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
                refetchQueries: [getOperationName(query.GET_BOOKS)],
                variables: {
                  action: 'DELETE',
                },
              }).then(() => {
                setSelectedRows([])
                setIsOpen(false)
              })
            } else {
              deleteOrg({
                refetchQueries: [getOperationName(query.GET_BOOKS)],
                variables: { id: selectedRows },
              }).then(() => {
                setSelectedRows([])
                setIsOpen(false)
              })
            }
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
