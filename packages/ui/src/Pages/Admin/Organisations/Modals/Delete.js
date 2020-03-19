/* eslint-disable react/prop-types */
import React, { useState } from 'react'

import { useMutation } from '@apollo/react-hooks'
// import styled from 'styled-components'
import { Button } from '@pubsweet/ui'

import { v4 as uuidv4 } from 'uuid'

import query from '../../graphql'
import { DeleteConfirmation } from './'

export default ({ refetchData, selectedRow }) => {
  const [modalIsOpen, setIsOpen] = useState(false)

  const [deleteOrg] = useMutation(query.DELETE_ORGANISATION)

  return (
    <>
      <Button
        onClick={e => {
          setIsOpen(true)
        }}
        primary
      >
        Delete Organisation
      </Button>

      <DeleteConfirmation
        confirmAction={() => {
          deleteOrg({
            variables: { id: selectedRow },
          }).then(() => {
            setIsOpen(false)
            refetchData(uuidv4())
          })
        }}
        modalIsOpen={modalIsOpen}
        setIsOpen={setIsOpen}
      />
    </>
  )
}
