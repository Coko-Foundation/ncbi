/* eslint-disable react/prop-types */
import React, { useState } from 'react'
import { useMutation } from '@apollo/react-hooks'
import styled from 'styled-components'
import { Icon } from '@pubsweet/ui'

import { v4 as uuidv4 } from 'uuid'

import query from '../graphql'
import { DeleteConfirmation, SelectInformation } from '../../../components'
// import { SelectInformation } from './Modals'

const ActionIcon = styled(Icon)`
  padding: 5px 5px;
  vertical-align: text-top;
  background: #e76218;
  cursor: pointer;
  margin-left: 10px;
  border-radius: 3px;
  margin-top: 6px;
`

export default ({ refetchData, selectedRows, setSelectedRows }) => {
  const [modalIsOpen, setIsOpen] = useState(false)

  const [deleteOrg] = useMutation(query.DELETE_ORGANISATION)
  const [checkAll] = useMutation(query.CHECKALL_ORGANISATION)

  return (
    <>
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
                variables: {
                  action: 'DELETE',
                },
              }).then(() => {
                setSelectedRows([])
                setIsOpen(false)
                refetchData(uuidv4())
              })
            } else {
              deleteOrg({
                variables: { id: selectedRows },
              }).then(() => {
                setSelectedRows([])
                setIsOpen(false)
                refetchData(uuidv4())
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
    </>
  )
}
