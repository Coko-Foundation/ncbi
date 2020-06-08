/* eslint-disable react/prop-types */
import React, { useState, useContext } from 'react'
import { useMutation } from '@apollo/react-hooks'
import styled from 'styled-components'
import { Button } from '@pubsweet/ui'

import query from '../../graphql'
import { DeleteConfirmation, Notification } from '../../../../components'
import ConstantsContext from '../../../../../../client/app/constantsContext'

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
  const { s } = useContext(ConstantsContext)

  const [deleteOrg, { error }] = useMutation(query.DELETE_ORGANISATION)

  return (
    <>
      <DeleteButton
        data-test-id="delete-edit-organisation"
        onClick={e => {
          setIsOpen(true)
        }}
        primary
        size="small"
      >
        {s('pages.button.deleteOrg')}
      </DeleteButton>

      <DeleteConfirmation
        confirmAction={() => {
          deleteOrg({
            variables: { id: selectedRow },
          }).then(() => {
            let type = 'success'
            let message = s('notifications.successDeleteOrg')
            if (error) {
              message = s('notifications.errorDeleteOrg')
              type = 'danger'
            }
            Notification({ message, type })
            setIsOpen(false)
            document.location.replace('/admin/organization')
          })
        }}
        modalIsOpen={modalIsOpen}
        setIsOpen={setIsOpen}
        title={s('confirm.deleteOrg')}
      />
    </>
  )
}
