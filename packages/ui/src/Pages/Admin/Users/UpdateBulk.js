/* eslint-disable object-shorthand */
/* eslint-disable sort-keys */
/* eslint-disable react/prop-types */
import React, { useState, useContext } from 'react'
import { useMutation } from '@apollo/react-hooks'
import { getOperationName } from 'apollo-utilities'
import query from '../graphql'

import {
  SelectInformation,
  UpdateConfirmation,
  Dropdown,
  Notification,
} from '../../../components'
import ConstantsContext from '../../../../../client/app/constantsContext'

export default ({ organisationId, selectedRows = [], setSelectedRows }) => {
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
  const { s } = useContext(ConstantsContext)

  const showNotification = () =>
    setTimeout(
      () =>
        Notification({
          message: s('notifications.usersStatusChange'),
          type: 'warning',
        }),
      500,
    )

  return (
    <>
      <Dropdown direction="up" itemsList={options} primary size="small">
        {s('pages.button.acceptUser')}
      </Dropdown>

      {selectedRows.length ? (
        <UpdateConfirmation
          confirmAction={() => {
            const selectedAll = selectedRows.includes('all')
            if (selectedAll) {
              checkAll({
                refetchQueries: [
                  getOperationName(query.GET_ORGANISATION_USERS),
                ],
                variables: {
                  action: userQuery === 'accept' ? 'VERIFY' : 'REJECT',
                  input: {
                    organisationId,
                  },
                },
              }).then(() => {
                setSelectedRows([])
                setIsOpen(false)
                showNotification()
              })
            } else {
              userQuery === 'accept'
                ? verify({
                    refetchQueries: [
                      getOperationName(query.GET_ORGANISATION_USERS),
                    ],
                    variables: {
                      id: selectedRows,
                      organisationId: organisationId,
                    },
                  }).then(param => {
                    setIsOpen(false)
                    setSelectedRows([])
                    showNotification()
                  })
                : reject({
                    refetchQueries: [
                      getOperationName(query.GET_ORGANISATION_USERS),
                    ],
                    variables: {
                      id: selectedRows,
                      organisationId: organisationId,
                    },
                  }).then(() => {
                    setIsOpen(false)
                    setSelectedRows([])
                    showNotification()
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
