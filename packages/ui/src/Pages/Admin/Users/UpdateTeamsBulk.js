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

export default ({ refetchData, selectedRows = [], teams, organisation }) => {
  const [modalIsOpen, setIsOpen] = useState(false)
  const [teamId, setTeamId] = useState()
  const [updateUserTeam] = useMutation(query.UPDATE_USER_TEAMS)

  // remove the first item as it is Organisation Admin
  // teams.shift()

  const options = teams.map(item => ({
    title: item.name,
    value: item.id,
    onClick: e => {
      setTeamId(item.id)
      // setagreementStatus(true)
      setIsOpen(true)
    },
  }))

  return (
    <>
      <Dropdown direction="up" itemsList={options} primary>
        Team
      </Dropdown>

      {selectedRows.length ? (
        <UpdateConfirmation
          confirmAction={() => {
            console.log('---', {
              id: selectedRows,
              organisationId: organisation,
              role: teamId,
            })
            updateUserTeam({
              variables: {
                id: selectedRows,
                organisationId: organisation,
                role: teamId,
              },
            }).then(() => {
              setIsOpen(false)
              refetchData(uuidv4())
            })
          }}
          modalIsOpen={modalIsOpen}
          setIsOpen={setIsOpen}
          title="Are you sure you want to assign team to these users? "
        />
      ) : (
        <SelectInformation modalIsOpen={modalIsOpen} setIsOpen={setIsOpen} />
      )}
    </>
  )
}
