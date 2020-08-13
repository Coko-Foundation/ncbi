/* eslint-disable react/prop-types */
import React, { useState, useContext } from 'react'
import { useMutation } from '@apollo/react-hooks'
import { getOperationName } from 'apollo-utilities'
import styled from 'styled-components'
import { Icon } from '@pubsweet/ui'
import ConstantsContext from '../../../../../client/app/constantsContext'
import query from '../graphql'

import {
  Notification,
  DeleteConfirmation,
  SelectInformation,
} from '../../../components'
// import { SelectInformation } from './Modals'

const ActionIcon = styled(Icon)`
  padding: 5px 5px;
  vertical-align: text-top;
  background: #e76218;
  cursor: pointer;
  border-radius: 3px;
`

export default ({ selectedRows, setSelectedRows }) => {
  const [modalIsOpen, setIsOpen] = useState(false)
  const { s } = useContext(ConstantsContext)
  const [deleteOrg] = useMutation(query.DELETE_ORGANISATION)
  const [checkAll] = useMutation(query.CHECKALL_ORGANISATION)

  return (
    <div>
      <ActionIcon
        color="#fff"
        data-test-id="bulk-delete-organisations"
        icon="trash"
        onClick={e => {
          setIsOpen(true)
        }}
        primary
      >
        trash
      </ActionIcon>
      {selectedRows.length ? (
        <DeleteConfirmation
          confirmAction={async () => {
            try {
              // let message = ''
              const selectedAll = selectedRows.includes('all')
              if (selectedAll) {
                checkAll({
                  refetchQueries: [getOperationName(query.GET_ORGANISATIONS)],
                  variables: {
                    action: 'DELETE',
                  },
                }).then(() => {
                  setSelectedRows([])
                  setIsOpen(false)
                  const message = s('notifications.successDeleteOrgs')
                  Notification({ message })
                })
              } else {
                await deleteOrg({
                  refetchQueries: [getOperationName(query.GET_ORGANISATIONS)],
                  variables: { id: selectedRows },
                }).then(props => {
                  setSelectedRows([])
                  setIsOpen(false)
                  const message =
                    selectedRows.length > 1
                      ? s('notifications.successDeleteOrgs')
                      : s('notifications.successDeleteOrg')
                  Notification({ message })
                })
              }
            } catch (e) {
              Notification({
                message: (
                  <>
                    {s('notifications.orgsRelated')} <br />
                    <small> {e.toString()}</small>
                  </>
                ),
                title: s('notifications.errorDeleteOrgTitle'),
                type: 'danger',
              })
              setIsOpen(false)
            }
          }}
          modalIsOpen={modalIsOpen}
          setIsOpen={setIsOpen}
          title={s('confirm.deleteOrgs')}
        />
      ) : (
        <SelectInformation modalIsOpen={modalIsOpen} setIsOpen={setIsOpen} />
      )}
    </div>
  )
}
