/* eslint-disable no-unused-expressions */
/* eslint-disable sort-keys */
/* eslint-disable react/prop-types */
import React, { useState } from 'react'
import { useMutation } from '@apollo/react-hooks'
import { getOperationName } from 'apollo-utilities'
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

export default ({
  selectedRows = [],
  setSelectedRows,
  teams = [],
  organisationId,
}) => {
  const [modalIsOpen, setIsOpen] = useState(false)
  const [teamId, setTeamId] = useState()
  const [roleName, setRoleName] = useState()
  const [updateUserTeam] = useMutation(query.UPDATE_USER_TEAMS)
  const [checkAll] = useMutation(query.CHECKALL_ORGANISATION_USER)

  const options = []
  // remove the first item as it is Organisation Admin
  teams
    .filter(team => team.role === 'editor')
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

  return (
    <>
      <Dropdown
        dataTestId="bulk-update-teams"
        direction="up"
        itemsList={options}
        primary
        size="small"
      >
        Assign Roles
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
                  action: 'ASSIGNTEAM',
                  input: {
                    organisationId,
                    role: teamId,
                  },
                },
              }).then(() => {
                setSelectedRows([])
                setIsOpen(false)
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
