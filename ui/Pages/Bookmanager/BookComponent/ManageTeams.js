/* eslint-disable no-restricted-globals */
import React, { useRef } from 'react'
import PropTypes from 'prop-types'
import { groupBy, map, cloneDeep } from 'lodash'
import { useMutation } from '@apollo/client'
import { getOperationName } from '@apollo/client/utilities'
import styled from 'styled-components'
import { Button, IconButton as uiIconButton } from '@pubsweet/ui'
import {
  TableWithToolbar,
  ActionBar,
  Notification,
  ButtonGroup,
} from '../../../components'
import FormBookComponentTeam from './teams/FormBookComponentTeam'

import query from '../graphql'

const FormWrapper = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;

  > div:first-child {
    flex-grow: 1;
  }
`

const IconButton = styled(uiIconButton)`
  padding-right: 8px;

  svg {
    max-width: 20px;
  }
`

const ManageTeams = ({ values, book }) => {
  location.hash = 'teams'
  const modalRef = useRef(null)
  const [updateBookTeam] = useMutation(query.UPDATE_BOOK_TEAM)

  let verifiedUsers = []

  ;((values || {}).teams || []).forEach(team => {
    if (team.members.length) {
      const flatMembers = team.members.map(member => ({
        id: member.user.id,
        teamId: team.id,
        userId: member.user.id,
        username: member.user.username,
      }))

      verifiedUsers = verifiedUsers.concat(flatMembers)
    }
  })

  const bookTeams = []

  if (book && book.teams) {
    book.teams.forEach(team => {
      const bookTeam = cloneDeep(team)
      const bookComponentTeam = values.teams.find(tm => tm.role === team.role)
      bookTeam.id = bookComponentTeam ? bookComponentTeam.id : team.id
      bookTeams.push(bookTeam)
    })
  }

  const handleClickSave = async () => {
    try {
      const formData = await modalRef.current.triggerSave()

      if (formData) {
        values.teams.forEach(team => {
          if (!formData.teamMembers.find(data => data.teamId === team.id)) {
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
          refetchQueries: [getOperationName(query.GET_BOOK_COMPONENT)],
          variables: {
            input: updatedTeams,
          },
        })

        Notification({
          message: 'User teams saved successfully',
          type: 'success',
        })

        window.location.reload(false)
      }
    } catch (e) {
      Notification({
        message: 'User teams could not be saved ',
        title: 'Error',
        type: 'danger',
      })
    }
  }

  const handleClickRemove = async tableProps => {
    modalRef.current.unassign(tableProps.selectedRows)
    // Notification({
    //   message: 'Can`t delete editors',
    //   title: 'You have selected editors',
    //   type: 'warning',
    // })
  }

  return (
    <TableWithToolbar>
      {tableProps => (
        <FormWrapper>
          <FormBookComponentTeam
            bookComponent={values}
            formikFormRef={modalRef}
            tableProps={tableProps}
            teamBookMembers={bookTeams}
            teamMembers={verifiedUsers}
          />

          <ActionBar
            leftComponent={
              <ButtonGroup>
                <Button
                  key="save"
                  onClick={handleClickSave}
                  primary
                  size="small"
                >
                  Save
                </Button>
                <IconButton
                  icon="trash-2"
                  key="trash"
                  onClick={() => handleClickRemove(tableProps)}
                  primary
                  size="small"
                >
                  Remove from team
                </IconButton>
              </ButtonGroup>
            }
          />
        </FormWrapper>
      )}
    </TableWithToolbar>
  )
}

ManageTeams.propTypes = {
  values: PropTypes.arrayOf(PropTypes.node),
  book: PropTypes.arrayOf(PropTypes.node),
}

ManageTeams.defaultProps = {
  values: [],
  book: [],
}

export default ManageTeams
