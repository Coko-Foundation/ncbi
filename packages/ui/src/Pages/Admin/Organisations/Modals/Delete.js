/* eslint-disable react/prop-types */
import React, { useState } from 'react'
import { useMutation } from '@apollo/react-hooks'
// import styled from 'styled-components'
import { Button } from '@pubsweet/ui'

import query from '../../graphql'
import { DeleteConfirmation } from '../../../../components'

export default ({ selectedRow }) => {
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
            document.location.replace('/admin/organisation')
            // return <Redirect to="/admin/organisation" />
          })
        }}
        modalIsOpen={modalIsOpen}
        setIsOpen={setIsOpen}
      />
    </>
  )
}
