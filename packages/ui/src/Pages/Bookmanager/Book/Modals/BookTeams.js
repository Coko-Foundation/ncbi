/* eslint-disable no-param-reassign */
/* eslint-disable no-debugger */
/* eslint-disable prettier/prettier */
/* eslint-disable react/prop-types */
import React, { useState, useRef } from 'react'
import { groupBy, map } from 'lodash'
import { useMutation, useQuery } from '@apollo/react-hooks'
import { getOperationName } from 'apollo-utilities'
import styled from 'styled-components'
import Modal from 'react-modal'
import { Button, IconButton } from '@pubsweet/ui'
import { th, darken } from '@pubsweet/ui-toolkit'
import {
  Modal as CreateModal,
  ModalBody,
  ModalFooter,
  ModalHeader,
  TableWithToolbar,
} from '../../../../components'
import { FormBookTeam } from '../Form'

import query from '../../graphql'

Modal.setAppElement('#root')
Modal.defaultStyles.overlay.backgroundColor = 'rgba(0,0,0,0.8)'
const BookTitle = styled.span`
  color: ${darken('colorPrimary', 0.5)};
  font-family: ${th('fontInterface')};
`
const Root = styled.div`
  font-family: ${th('fontInterface')};
`
const NewButton = styled(Button)`
  color: ${th('colorPrimary')};
  border: ${th('borderWidth')} ${th('borderStyle')} ${th('colorPrimary')};
  border-radius: ${th('borderRadius')};

  background: white;
  margin: 0;
  padding-top: 0;
  padding-bottom: 0;
  height: 35px;

  &:hover {
    background: transparent;
  }
  &:focus {
    background: transparent;
  }
`
const OutlinedButton = styled(Button)`
  color: ${th('colorPrimary')};
  border: ${th('borderWidth')} ${th('borderStyle')} ${th('colorPrimary')};
  border-radius: ${th('borderRadius')};

  background: transparent;
  margin: 0 10px;

  &:hover {
    background: transparent;
  }
  &:focus {
    background: transparent;
  }
`

const StyledModal = styled(Modal)`
  > div {
    width: 100%;
  }
  position: fixed;
  top: 50%;
  left: 50%;
  -webkit-transform: translate(-50%, -50%);
  transform: translate(-50%, -50%);
`

export default ({ book }) => {
  const [modalIsOpen, setIsOpen] = useState(false)
  const modalRef = useRef(null)
  const [updateBookTeam] = useMutation(query.UPDATE_BOOK_TEAM)

  const { data: teamMembers } = useQuery(query.GET_BOOK_TEAMS, {
    variables: {
      where: {
        objectId: book.id,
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

  return (
    <Root>
      <NewButton
        data-test-id="bookTeams"
        onClick={e => {
          setIsOpen(true)
        }}
        primary
        size="small"
      >
        Team
      </NewButton>

      <StyledModal isOpen={modalIsOpen}>
        <CreateModal>
          <TableWithToolbar tools={[]}>
            {tableProps => (
              <>
                <ModalHeader hideModal={() => setIsOpen(false)}>
                  Team: <BookTitle>{book.title}</BookTitle>
                </ModalHeader>
                <ModalBody height="60vh">
                  <FormBookTeam
                    book={book}
                    formikFormRef={modalRef}
                    tableProps={tableProps}
                    teamMembers={verifiedUsers || []}
                  />
                </ModalBody>
                <ModalFooter>
                  <Button
                    data-test-id="save-book-team"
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
                            getOperationName(query.GET_BOOK_COMPONENT),
                          ],
                          awaitRefetchQueries: true,
                          variables: {
                            input: updatedTeams,
                          },
                        })

                        setIsOpen(false)
                      }
                    }}
                    primary
                  >
                    Save
                  </Button>

                  <OutlinedButton
                    data-test-id="cancel-book-metadata"
                    onClick={() => setIsOpen(false)}
                    primary
                  >
                    Cancel
                  </OutlinedButton>
                  <IconButton
                    onClick={async () => {
                      modalRef.current.unassign(tableProps.selectedRows)
                    }}
                    primary
                    icon="trash-2"
                  >
                    Remove from team
                  </IconButton>
                </ModalFooter>
              </>
            )}
          </TableWithToolbar>
        </CreateModal>
      </StyledModal>
    </Root>
  )
}
