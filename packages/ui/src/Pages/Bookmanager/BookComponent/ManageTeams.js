/* eslint-disable no-unused-vars */
/* eslint-disable no-param-reassign */
/* eslint-disable no-debugger */
/* eslint-disable prettier/prettier */
/* eslint-disable react/prop-types */
import React, { useRef } from 'react'
import { groupBy, map } from 'lodash'
import { useMutation, useQuery } from '@apollo/react-hooks'
import { getOperationName } from 'apollo-utilities'
// import styled from 'styled-components'
import Modal from 'react-modal'
import { Button, IconButton } from '@pubsweet/ui'
// import { th, darken } from '@pubsweet/ui-toolkit'
import { TableWithToolbar, ActionBar } from '../../../components'
import { FormBookComponentTeam } from './'

import query from '../graphql'

Modal.setAppElement('#root')
Modal.defaultStyles.overlay.backgroundColor = 'rgba(0,0,0,0.8)'

export default ({ book, values }) => {
  const modalRef = useRef(null)
  const [updateBookTeam] = useMutation(query.UPDATE_BOOK_TEAM)

  const { data: teamMembers } = useQuery(query.GET_BOOK_TEAMS, {
    variables: {
      where: {
        objectId: book.id,
      },
    },
  })

  // console.log('Book component', values)
  // console.log('Book ', book.users.results)
  // console.log('teamMembers', teamMembers)

  let verifiedUsers = []
  ;((teamMembers || { teams: [] }).teams || []).forEach(team => {
    if (team.members.length) {
      const flatMembers = team.members
        .filter(member => member.status === 'enabled')
        .map(member => ({
          id: member.user.id,
          teamId: team.id,
          userId: member.user.id,
          username: member.user.username,
        }))
      verifiedUsers = verifiedUsers.concat(flatMembers)
    }
  })

  return (
    <>
      <TableWithToolbar tools={[]}>
        {tableProps => (
          <>
            <FormBookComponentTeam
              book={book}
              formikFormRef={modalRef}
              tableProps={tableProps}
              teamMembers={verifiedUsers || []}
            />

            {/* <ActionBar
              items={[
                <Button
                  onClick={async () => {
                    const formData = await modalRef.current.triggerSave()
                    if (formData) {
                      book.teams.forEach(team => {
                        if (
                          !formData.teamMembers.find(
                            data => data.teamId === team.id,
                          )
                        ) {
                          formData.teamMembers.push({
                            teamId: team.id,
                            userId: null,
                          })
                        }
                      })

                      const updatedTeams = map(
                        groupBy(formData.teamMembers, data => data.teamId),
                        grouped => {
                          const members = grouped.map(group => {
                            if (group.userId) {
                              return {
                                status: 'enabled',
                                user: { id: group.userId },
                              }
                            }
                            return null
                          })

                          return {
                            id: grouped[0].teamId,
                            team: { members },
                          }
                        },
                      )

                      updateBookTeam({
                        refetchQueries: [
                          getOperationName(query.GET_BOOK_TEAMS),
                        ],
                        variables: {
                          input: updatedTeams,
                        },
                      })
                    }
                  }}
                  primary
                >
                  Save
                </Button>,
                <IconButton
                  icon="trash-2"
                  onClick={async () => {
                    modalRef.current.unassign(tableProps.selectedRows)
                  }}
                  primary
                >
                  Remove from team
                </IconButton>,
              ]}
            /> */}
          </>
        )}
      </TableWithToolbar>
    </>
  )
}
