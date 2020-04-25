/* eslint-disable no-unused-expressions */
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

export default ({
  refetchData,
  selectedRows = [],
  setSelectedRows,
  teams,
  organisationId,
}) => {
  const [modalIsOpen, setIsOpen] = useState(false)
  const [teamId, setTeamId] = useState()
  const [roleName, setRoleName] = useState()
  const [updateUserTeam] = useMutation(query.UPDATE_USER_TEAMS)
  const [checkAll] = useMutation(query.CHECKALL_ORGANISATION_USER)

  const options = []
  // remove the first item as it is Organisation Admin
  teams.forEach((item, i) => {
    i > 0
      ? options.push({
          title: item.name,
          value: item.id,
          onClick: () => {
            setTeamId(item.role)
            setRoleName(item.name)
            setIsOpen(true)
          },
        })
      : null
  })

  return (
    <>
      <Dropdown direction="up" itemsList={options} primary size="small">
        Assign Roles
      </Dropdown>

      {selectedRows.length ? (
        <UpdateConfirmation
          confirmAction={() => {
            const selectedAll = selectedRows.includes('all')
            if (selectedAll) {
              checkAll({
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
                refetchData(uuidv4())
              })
            } else {
              updateUserTeam({
                variables: {
                  id: selectedRows,
                  organisationId,
                  role: teamId,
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
          title={`Are you sure you want to assign "${roleName}" to these users? `}
        />
      ) : (
        <SelectInformation modalIsOpen={modalIsOpen} setIsOpen={setIsOpen} />
      )}
    </>
  )
}
