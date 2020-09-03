/* eslint-disable no-restricted-globals */
/* eslint-disable no-unused-vars */
/* eslint-disable no-param-reassign */
/* eslint-disable no-debugger */
/* eslint-disable prettier/prettier */
/* eslint-disable react/prop-types */
import React, { useRef } from 'react'
import { groupBy, map, cloneDeep } from 'lodash'
import { useMutation, useQuery } from '@apollo/react-hooks'
import { getOperationName } from 'apollo-utilities'
import styled from 'styled-components'
import Modal from 'react-modal'
import { Button, IconButton as uiIconButton } from '@pubsweet/ui'
import { TableWithToolbar, ActionBar, Notification } from '../../../components'
import FormBookComponentTeam from './teams/FormBookComponentTeam'

import query from '../graphql'

Modal.setAppElement('#root')
Modal.defaultStyles.overlay.backgroundColor = 'rgba(0,0,0,0.8)'
const IconButton = styled(uiIconButton)`
  padding-right: 8px;
  svg {
    max-width: 20px;
  }
`

export default ({ values }) => {
  location.hash = 'teams'
  const modalRef = useRef(null)
  const [updateBookTeam] = useMutation(query.UPDATE_BOOK_TEAM)

  const { data: teamMembers } = useQuery(query.GET_BOOK_COMPONENT_TEAMS, {
    variables: {
      where: {
        objectId: values.id,
      },
    },
  })

  const { data: teamBookMembers } = useQuery(query.GET_BOOK_TEAMS, {
    variables: {
      where: {
        objectId: values.bookId,
      },
    },
  })

  let verifiedUsers = []
  ;((teamMembers || {}).teams || []).forEach(team => {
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

  const bookTeams = []
  if (teamBookMembers && teamBookMembers.teams) {
    teamBookMembers.teams.forEach(team => {
      const bookTeam = cloneDeep(team)
      const bookComponentTeam = values.teams.find(tm => tm.role === team.role)
      bookTeam.id = bookComponentTeam ? bookComponentTeam.id : team.id
      bookTeams.push(bookTeam)
    })
  }

  return (
    <>
      <TableWithToolbar tools={[]}>
        {tableProps => (
          <>
            <FormBookComponentTeam
              bookComponent={values}
              formikFormRef={modalRef}
              tableProps={tableProps}
              teamBookMembers={bookTeams}
              teamMembers={verifiedUsers}
            />

            <ActionBar
              items={[
                <Button
                  onClick={async () => {
                    try {
                      const formData = await modalRef.current.triggerSave()

                      if (formData) {
                        values.teams.forEach(team => {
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

                        await updateBookTeam({
                          awaitRefetchQueries: true,
                          refetchQueries: [
                            getOperationName(query.GET_BOOK_COMPONENT_TEAMS),
                            getOperationName(query.GET_BOOK_COMPONENT),
                          ],
                          variables: {
                            input: updatedTeams,
                          },
                        })

                        Notification({
                          message: 'User teams saved successfully',
                          type: 'success',
                        })
                      }
                    } catch (e) {
                      Notification({
                        message: 'User teams could not be saved ',
                        title: 'Error',
                        type: 'danger',
                      })
                    }
                  }}
                  primary
                  size="small"
                >
                  Save
                </Button>,
                <IconButton
                  icon="trash-2"
                  onClick={async () => {
                    modalRef.current.unassign(tableProps.selectedRows)
                    // Notification({
                    //   message: 'Can`t delete editors',
                    //   title: 'You have selected editors',
                    //   type: 'warning',
                    // })
                  }}
                  primary
                  size="small"
                >
                  Remove from team
                </IconButton>,
              ]}
              position="fixed"
            />
          </>
        )}
      </TableWithToolbar>
    </>
  )
}
