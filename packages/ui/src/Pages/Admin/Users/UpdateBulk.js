/* eslint-disable object-shorthand */
/* eslint-disable sort-keys */
/* eslint-disable react/prop-types */
import React, { useState } from 'react'
import { useMutation } from '@apollo/react-hooks'
import { v4 as uuidv4 } from 'uuid'
// import styled from 'styled-components'
import query from '../graphql'

import {
  SelectInformation,
  UpdateConfirmation,
  Dropdown,
} from '../../../components'

export default ({
  refetchData,
  organisationId,
  selectedRows = [],
  setSelectedRows,
}) => {
  const [modalIsOpen, setIsOpen] = useState(false)
  const [userQuery, setQuery] = useState('verify')

  const [verify] = useMutation(query.VERIFY_USER)
  const [reject] = useMutation(query.REJECT_USER)
  const [checkAll] = useMutation(query.CHECKALL_ORGANISATION_USER)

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
      <Dropdown direction="up" itemsList={options} size="small" primary>
        Accept User
      </Dropdown>

      {selectedRows.length ? (
        <UpdateConfirmation
          confirmAction={() => {
            const selectedAll = selectedRows.includes('all')
            if (selectedAll) {
              checkAll({
                variables: {
                  action: userQuery === 'accept' ? 'VERIFY' : 'REJECT',
                  input: {
                    organisationId,
                  },
                },
              }).then(() => {
                setSelectedRows([])
                setIsOpen(false)
                refetchData(uuidv4())
              })
            } else {
              userQuery === 'accept'
                ? verify({
                    variables: {
                      id: selectedRows,
                      organisationId: organisationId,
                    },
                  }).then(() => {
                    setIsOpen(false)
                    setSelectedRows([])
                    refetchData(uuidv4())
                  })
                : reject({
                    variables: {
                      id: selectedRows,
                      organisationId: organisationId,
                    },
                  }).then(() => {
                    setIsOpen(false)
                    setSelectedRows([])
                    refetchData(uuidv4())
                  })
            }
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
