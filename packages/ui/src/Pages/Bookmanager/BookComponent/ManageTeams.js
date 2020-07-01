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

  let verifiedUsers = []

  values.bookComponentUsers.results.forEach(item => {
    const flatMember = item.teams.map(role => ({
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
              book={book}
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
                    const formData = await modalRef.current.triggerSave()
                    console.log(
                      'values.bookComponentUsers.results',
                      formData,
                      values.bookComponentUsers.results,
                    )
                    const submitData = []
                    if (formData) {
                      formData.teamMembers.forEach(userTeam => {
                        userTeam.teams.forEach(team => {
                          submitData.push({
                            teamId: team.id,
                            userId: userTeam.id,
                          })
                        })
                      })
                      // console.log(
                      //   'formData.teamMembers',
                      //   submitData,
                      //   map(groupBy(submitData, data => data.teamId)),
                      // )
                      const updatedTeams = map(
                        groupBy(submitData, data => data.teamId),
                        grouped => {
                          // console.log('grouped', grouped)
                          const members = grouped.map(group => {
                            // console.log('group-', group)

                            if (group.userId) {
                              return {
                                status: 'enabled',
                                user: { id: group.userId },
                              }
                            }
                            return null
                          })
                          // console.log(' Members', members)

                          return {
                            id: grouped[0].teamId,
                            team: { members },
                          }
                        },
                      )
                      console.log('updatedTeams--', updatedTeams)

                      updateBookTeam({
                        refetchQueries: [
                          getOperationName(query.GET_BOOK_TEAMS),
                        ],
                        variables: {
                          input: updatedTeams.filter(x => x.id !== null),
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
            />
          </>
        )}
      </TableWithToolbar>
    </>
  )
}
