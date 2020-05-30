/* eslint-disable react/prop-types */
import React, { useState } from 'react'
import { useMutation } from '@apollo/react-hooks'
import styled from 'styled-components'
import { Button } from '@pubsweet/ui'

import query from '../../graphql'
import { DeleteConfirmation, Notification } from '../../../../components'

const DeleteButton = styled(Button)`
  background: #e76218;
  border-radius: 3px;
  padding: ${props => (props.size === 'small' ? '2px' : '8px')};

  &:hover {
    background: #d7611f;
  }
  &:focus {
    background: #d7611f;
  }
`
export default ({ selectedRow }) => {
  const [modalIsOpen, setIsOpen] = useState(false)

  const [deleteOrg, { error }] = useMutation(query.DELETE_ORGANISATION)

  return (
    <>
      <DeleteButton
        onClick={e => {
          setIsOpen(true)
        }}
        primary
        size="small"
      >
        Delete Organization
      </DeleteButton>

      <DeleteConfirmation
        confirmAction={() => {
          deleteOrg({
            variables: { id: selectedRow },
          }).then(() => {
            let type = 'success'
            let message = 'Organization was deleted succesfully'
            if (error) {
              message = 'Organization was not deleted'
              type = 'error'
            }
            Notification({ message, type })
            setIsOpen(false)
            document.location.replace('/admin/organization')
          })
        }}
        modalIsOpen={modalIsOpen}
        setIsOpen={setIsOpen}
      />
    </>
  )
}
