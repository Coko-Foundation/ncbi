/* eslint-disable react/prop-types */
import React, { useState, useContext } from 'react'
import { useMutation } from '@apollo/client'
import { getOperationName } from '@apollo/client/utilities'
import styled from 'styled-components'
import query from '../graphql'

import {
  SelectInformation,
  UpdateConfirmation,
  Dropdown as uiDropdown,
  Notification,
} from '../../../components'

import ConstantsContext from '../../../../app/constantsContext'

const Dropdown = styled(uiDropdown)`
  background: white;
`

export default ({
  selectedRows = [],
  setSelectedRows,
  teams = [],
  organization,
  users = [],
}) => {
  const { s } = useContext(ConstantsContext)
  const [modalIsOpen, setIsOpen] = useState(false)
  const [team, setTeam] = useState({})

  const [updateUserTeam, { loading }] = useMutation(query.UPDATE_MEMBER_TEAMS)

  const [checkAll, { loading: loadingAll }] = useMutation(
    query.CHECKALL_ORGANISATION_USER,
  )

  const mutationsLoading = loading || loadingAll

  const organisationId = organization?.id

  const options = []

  const filterRolesPublisher = tm =>
    tm.role === 'editor' || tm.role === 'orgAdmin'
  // || tm.role === 'previewer' ||
  // tm.role === 'author'

  const filterRolesFunder = tm =>
    tm.role === 'orgAdmin' || tm.role === 'awardee'

  const filter =
    organization?.settings?.type === 'publisher'
      ? filterRolesPublisher
      : filterRolesFunder

  // remove the first item as it is Organisation Admin
  teams.filter(filter).forEach((item, i) => {
    options.push({
      title: item.name,
      value: item.id,
      onClick: itm => {
        setTeam(item)
        setIsOpen(true)
      },
    })
  })

  const disabled =
    mutationsLoading ||
    users
      .filter(usr => selectedRows.includes(usr.id))
      .every(sel => sel.status === 'unverified' || sel.status === 'disabled')

  const onlyEnabled = users
    .filter(usr => selectedRows.includes(usr.id))
    .every(sel => sel.status === 'enabled')

  return (
    <>
      <Dropdown
        dataTestId="bulk-update-teams"
        direction="up"
        disabled={selectedRows.length > 0 ? disabled : true}
        itemsList={options}
        primary
      >
        Assign Roles
      </Dropdown>

      {selectedRows.length ? (
        <UpdateConfirmation
          confirmAction={() => {
            const message = s('notifications.assignRolesWarning')
            const selectedAll = selectedRows.includes('all')

            if (selectedAll) {
              checkAll({
                refetchQueries: [
                  getOperationName(query.GET_ORGANISATION_USERS),
                ],
                variables: {
                  action: 'ASSIGNTEAM',
                  input: {
                    organisationId,
                    role: team.role,
                  },
                },
              })
                .then(() => {
                  setSelectedRows([])
                  setIsOpen(false)

                  if (!onlyEnabled) {
                    Notification({ message, type: 'warning' })
                  }
                })
                .catch(res => {
                  console.error(res)

                  Notification({
                    message: 'Could not update',
                    type: 'danger',
                    title: 'Error',
                  })
                })
            } else {
              updateUserTeam({
                refetchQueries: [
                  getOperationName(query.GET_ORGANISATION_USERS),
                ],
                variables: {
                  id: team.id,
                  members: selectedRows.map(id => ({
                    user: { id },
                    status: 'enabled',
                  })),

                  role: team.role,
                },
              })
                .then(() => {
                  setIsOpen(false)
                  setSelectedRows([])

                  if (!onlyEnabled) {
                    Notification({ message, type: 'warning' })
                  }
                })
                .catch(res => {
                  console.error(res)

                  Notification({
                    message: 'Could not update',
                    type: 'danger',
                    title: 'Error',
                  })
                })
            }
          }}
          modalIsOpen={modalIsOpen}
          setIsOpen={setIsOpen}
          title={`Are you sure you want to assign "${team.name}" to these users? `}
        />
      ) : (
        <SelectInformation modalIsOpen={modalIsOpen} setIsOpen={setIsOpen} />
      )}
    </>
  )
}
