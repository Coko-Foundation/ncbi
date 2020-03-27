/* eslint-disable sort-keys */
/* eslint-disable react/prop-types */
import React, { useState } from 'react'
import { useMutation } from '@apollo/react-hooks'
import { v4 as uuidv4 } from 'uuid'
import styled from 'styled-components'
import query from '../graphql'

import {
  SelectInformation,
  UpdateConfirmation,
  Dropdown as uiDropdown,
} from '../../../components'

const Dropdown = styled(uiDropdown)`
  background: white;
`

export default ({ refetchData, organisationId, selectedRows = [] }) => {
  const [modalIsOpen, setIsOpen] = useState(false)
  const [userQuery, setQuery] = useState('verify')

  const [verify] = useMutation(query.VERIFY_USER)
  const [reject] = useMutation(query.REJECT_USER)

  const options = [
    {
      title: 'Accept',
      value: true,
      onClick: e => {
        setQuery('accept')
        setIsOpen(true)
      },
    },
    {
      title: 'Reject',
      value: false,
      onClick: e => {
        setQuery('reject')
        setIsOpen(true)
      },
    },
  ]

  return (
    <>
      <Dropdown itemsList={options} direction="up" primary>
        Acccept User
      </Dropdown>

      {selectedRows.length ? (
        <UpdateConfirmation
          confirmAction={() => {
            console.log(userQuery)
            userQuery === 'accept'
              ? verify({
                  variables: {
                    id: selectedRows,
                    // eslint-disable-next-line object-shorthand
                    organisationId: organisationId,
                  },
                }).then(() => {
                  setIsOpen(false)
                  refetchData(uuidv4())
                })
              : reject({
                  variables: {
                    id: selectedRows,
                    // eslint-disable-next-line object-shorthand
                    organisationId: organisationId,
                  },
                }).then(() => {
                  setIsOpen(false)
                  refetchData(uuidv4())
                })
          }}
          modalIsOpen={modalIsOpen}
          setIsOpen={setIsOpen}
          title={`Are you sure you want to ${userQuery} these users? `}
        />
      ) : (
        <SelectInformation modalIsOpen={modalIsOpen} setIsOpen={setIsOpen} />
      )}
    </>
  )
}
