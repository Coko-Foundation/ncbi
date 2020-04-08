/* eslint-disable react/prop-types */
import React, { useState } from 'react'
import { useMutation } from '@apollo/react-hooks'
import styled from 'styled-components'
import { Icon } from '@pubsweet/ui'

import { v4 as uuidv4 } from 'uuid'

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

export default ({ refetchData, selectedRows }) => {
  const [modalIsOpen, setIsOpen] = useState(false)

  const [deleteOrg] = useMutation(query.DELETE_BOOKS)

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
            deleteOrg({
              variables: { id: selectedRows },
            }).then(() => {
              setIsOpen(false)
              refetchData(uuidv4())
            })
          }}
          modalIsOpen={modalIsOpen}
          setIsOpen={setIsOpen}
          title="Are you sure you want to delete books?"
        />
      ) : (
        <SelectInformation modalIsOpen={modalIsOpen} setIsOpen={setIsOpen} />
      )}
    </>
  )
}
