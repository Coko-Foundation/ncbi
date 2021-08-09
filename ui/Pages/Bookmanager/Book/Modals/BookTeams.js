/* eslint-disable react/prop-types */
import React, { useState, useRef } from 'react'
import { useMutation } from '@apollo/client'
import { getOperationName } from '@apollo/client/utilities'
import styled from 'styled-components'
import { Action as ActionButton } from '@pubsweet/ui'
import { th, darken } from '@pubsweet/ui-toolkit'
import {
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
  TableWithToolbar,
  Button,
  FixedLoader,
} from '../../../../components'

import { FormBookTeam } from '../Form'

import query from '../../graphql'

const BookTitle = styled.span`
  color: ${darken('colorPrimary', 0.5)};
  font-family: ${th('fontInterface')};
`

const Container = styled.div`
  display: flex;
  flex-direction: row;
  justify-content: space-between;
  width: 100%;
`

const Root = styled.div`
  font-family: ${th('fontInterface')};
  width: 100%;
`

export default ({ book }) => {
  const [modalIsOpen, setIsOpen] = useState(false)
  const modalRef = useRef(null)
  const [updateBookTeam, { loading }] = useMutation(query.UPDATE_BOOK_TEAM)

  return (
    <Root>
      <ActionButton
        data-test-id="bookTeams"
        onClick={e => {
          setIsOpen(true)
        }}
      >
        Team
      </ActionButton>
      <TableWithToolbar>
        {tableProps => (
          <Modal isOpen={modalIsOpen}>
            <ModalHeader hideModal={() => setIsOpen(false)}>
              Team: <BookTitle>{book.title}</BookTitle>
            </ModalHeader>
            <ModalBody height="60vh">
              <FormBookTeam
                formikFormRef={modalRef}
                tableProps={tableProps}
                values={book}
              />
            </ModalBody>
            <ModalFooter>
              <Container>
                <div>
                  <Button
                    data-test-id="save-book-team"
                    disabled={loading}
                    onClick={async () => {
                      const formData = await modalRef.current.triggerSave()

                      if (formData) {
                        const members = formData.teams.map(team => ({
                          id: team.id,
                          team: {
                            members: team.members.map(tm => ({
                              status: tm.status,
                              user: { id: tm.user.id },
                            })),
                          },
                        }))

                        updateBookTeam({
                          awaitRefetchQueries: true,
                          refetchQueries: [
                            getOperationName(query.GET_BOOK_USERS),
                            getOperationName(query.GET_BOOK_COMPONENT),
                          ],
                          variables: {
                            input: members,
                          },
                        })
                          .then(() => {
                            setIsOpen(false)
                          })
                          .catch(res => {
                            console.error(res)

                            Notification({
                              message: 'Could not update',
                              type: 'danger',
                              title: 'Error',
                            })
                          })
                      }
                    }}
                    status="primary"
                  >
                    {loading ? 'Saving...' : 'Save'}
                  </Button>

                  <Button
                    color={th('colorPrimary')}
                    data-test-id="cancel-book-metadata"
                    onClick={() => setIsOpen(false)}
                    outlined
                    size="small"
                  >
                    {loading ? 'Close' : 'Cancel'}
                  </Button>
                </div>
                <Button
                  icon="trash-2"
                  iconPosition="end"
                  onClick={async () => {
                    modalRef.current.unassign(tableProps.selectedRows)
                  }}
                  outlined
                  size="small"
                  status="primary"
                >
                  Remove from team
                </Button>
              </Container>
            </ModalFooter>
          </Modal>
        )}
      </TableWithToolbar>
      {loading && <FixedLoader title="Saving book teams..." />}
    </Root>
  )
}
