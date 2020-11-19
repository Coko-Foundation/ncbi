/* eslint-disable no-unused-expressions */
/* eslint-disable sort-keys */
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
  users,
}) => {
  const { s } = useContext(ConstantsContext)
  const [modalIsOpen, setIsOpen] = useState(false)
  const [teamId, setTeamId] = useState()
  const [roleName, setRoleName] = useState()
  const [updateUserTeam] = useMutation(query.UPDATE_USER_TEAMS)
  const [checkAll] = useMutation(query.CHECKALL_ORGANISATION_USER)
  const organisationId = organization?.id
  const role =
    organization?.settings.type === 'publisher' ? 'editor' : 'awardee'
  const options = []
  // remove the first item as it is Organisation Admin
  teams
    .filter(team => team.role === role)
    .forEach((item, i) => {
      options.push({
        title: item.name,
        value: item.id,
        onClick: () => {
          setTeamId(item.role)
          setRoleName(item.name)
          setIsOpen(true)
        },
      })
    })

  const disabled = users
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
        disabled={selectedRows.length > 0 ? disabled : false}
        itemsList={options}
        primary
        size="small"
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
                    role: teamId,
                  },
                },
              }).then(() => {
                setSelectedRows([])
                setIsOpen(false)
                if (!onlyEnabled) {
                  Notification({ message, type: 'warning' })
                }
              })
            } else {
              updateUserTeam({
                refetchQueries: [
                  getOperationName(query.GET_ORGANISATION_USERS),
                ],
                variables: {
                  id: selectedRows,
                  organisationId,
                  role: teamId,
                },
              }).then(() => {
                setIsOpen(false)
                setSelectedRows([])
                if (!onlyEnabled) {
                  Notification({ message, type: 'warning' })
                }
              })
            }
          }}
          modalIsOpen={modalIsOpen}
          setIsOpen={setIsOpen}
          title={`Are you sure you want to assign "${roleName}" to these users? `}
        />
      ) : (
        <SelectInformation modalIsOpen={modalIsOpen} setIsOpen={setIsOpen} />
      )}
    </>
  )
}
