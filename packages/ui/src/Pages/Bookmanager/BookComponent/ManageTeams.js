/* eslint-disable no-restricted-globals */
/* eslint-disable no-unused-vars */
/* eslint-disable no-param-reassign */
/* eslint-disable no-debugger */
/* eslint-disable prettier/prettier */
/* eslint-disable react/prop-types */
import React, { useRef } from 'react'
import { groupBy, map } from 'lodash'
import { useMutation } from '@apollo/react-hooks'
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

  let verifiedUsers = []

  values.bookComponentUsers.results.forEach(item => {
    const flatMember = item?.teams?.map(role => ({
      id: item.id,
      roleName: role.name,
      teamId: role.id,
      userId: item.id,
      username: item.username,
    }))
    verifiedUsers = verifiedUsers.concat(flatMember)
  })
  return (
    <>
      <TableWithToolbar tools={[]}>
        {tableProps => (
          <>
            <FormBookComponentTeam
              // book={book}
              bookComponent={values}
              formikFormRef={modalRef}
              possibleTeams={values.users}
              tableProps={tableProps}
              teamMembers={values.bookComponentUsers.results || []}
            />

            <ActionBar
              items={[
                <Button
                  onClick={async () => {
                    try {
                      //#region object of teams logic
                      const formData = await modalRef.current.triggerSave()
                      const possibleteams = []
                      values.bookComponentUsers.results.forEach(item =>
                        item.possibleTeams
                          ? possibleteams.push(...item.possibleTeams)
                          : null,
                      )
                      const uniqueTeams = map(
                        groupBy(possibleteams, item => item.value),
                        grouped => {
                          return grouped[0]
                        },
                      )
                      const submitData = []
                      if (formData) {
                        formData.teamMembers.forEach(userTeam => {
                          userTeam?.teams?.forEach(team => {
                            submitData.push({
                              teamId: team.id || team.value,
                              userId: userTeam.id,
                            })
                          })
                        })
                        const updatedTeams = map(
                          groupBy(submitData, data => data.teamId),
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
                        uniqueTeams.forEach(team => {
                          if (
                            !updatedTeams.find(data => data.id === team.value)
                          ) {
                            updatedTeams.push({
                              id: team.value,
                              team: { members: [] },
                            })
                          }
                        })
                        //#endregion
                        await updateBookTeam({
                          refetchQueries: [
                            getOperationName(query.GET_BOOK_COMPONENT),
                          ],
                          variables: {
                            input: updatedTeams.filter(x => x.id !== null),
                          },
                        })

                        Notification({
                          message: 'User teams saved successfully',
                          type: 'success',
                        })
                      }
                    } catch (e) {
                      console.log(e)
                      Notification({
                        title: 'Error',
                        message: 'User teams could not be saved ',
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
                    const inc = await modalRef.current.includesEditor(
                      tableProps.selectedRows,
                    )
                    if (!inc) {
                      modalRef.current.unassign(tableProps.selectedRows)
                    } else {
                      Notification({
                        title: 'You have selected editors',
                        message: 'Can`t delete editors',
                        type: 'warning',
                      })
                    }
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
