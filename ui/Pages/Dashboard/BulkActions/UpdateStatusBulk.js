/* eslint-disable object-shorthand */
/* eslint-disable react/prop-types */
import React, { useState, useContext } from 'react'
import { useMutation } from '@apollo/client'
import { getOperationName } from '@apollo/client/utilities'
import { th } from '@pubsweet/ui-toolkit'
import { ErrorText as uiErrorText, Icon } from '@pubsweet/ui'
import styled from 'styled-components'
import query from '../graphql'

import {
  SelectInformation,
  UpdateConfirmation,
  Dropdown,
} from '../../../components'
import ConstantsContext from '../../../../app/constantsContext'

const SuccessText = styled.div`
  align-content: center;
  align-items: center;
  color: ${props => props.theme.colorPrimary};
  display: flex;
`

const ErrorText = styled(uiErrorText)`
  align-content: center;
  align-items: center;
  display: flex;
`

export default ({
  organization,
  selectedRows = [],
  setSelectedRows,
  users,
}) => {
  const [modalIsOpen, setIsOpen] = useState(false)
  const { s } = useContext(ConstantsContext)
  const [userQuery, setQuery] = useState('verify')

  const [verify, { loading: loadingVerify }] = useMutation(query.VERIFY_USER)
  const [reject, { loading: loadingReject }] = useMutation(query.REJECT_USER)

  const [checkAll, { loading: loadingAll }] = useMutation(
    query.CHECKALL_ORGANISATION_USER,
  )

  const organisationId = organization?.id

  const options = [
    {
      title: (
        <SuccessText>
          <Icon color={th('colorPrimary')}>check</Icon> Accept user
        </SuccessText>
      ),
      value: true,
      onClick: e => {
        setQuery('accept')
        setIsOpen(true)
      },
    },
    {
      title: (
        <ErrorText>
          <Icon color={th('colorError')}>x</Icon> Reject user
        </ErrorText>
      ),
      value: false,
      onClick: e => {
        setQuery('reject')
        setIsOpen(true)
      },
    },
  ]

  const mutationsLoading = loadingVerify || loadingReject || loadingAll

  const disabled =
    mutationsLoading ||
    users
      .filter(usr => selectedRows.includes(usr.id))
      .every(sel => sel.status === 'enabled' || sel.status === 'disabled')

  return (
    <>
      <Dropdown
        dataTestId="bulk-update-accept"
        direction="up"
        disabled={selectedRows.length > 0 ? disabled : true}
        itemsList={options}
        primary
      >
        {s('pages.button.acceptUser')}
      </Dropdown>

      {selectedRows.length ? (
        <UpdateConfirmation
          confirmAction={() => {
            const selectedAll = selectedRows.includes('all')

            if (selectedAll) {
              checkAll({
                refetchQueries: [
                  getOperationName(query.GET_ORGANISATION_USERS),
                ],
                variables: {
                  action: userQuery === 'accept' ? 'VERIFY' : 'REJECT',
                  input: {
                    organisationId,
                  },
                },
              })
                .then(() => {
                  setSelectedRows([])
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
            } else {
              userQuery === 'accept'
                ? verify({
                    refetchQueries: [
                      getOperationName(query.GET_ORGANISATION_USERS),
                    ],
                    variables: {
                      id: selectedRows,
                      organisationId: organisationId,
                    },
                  })
                    .then(param => {
                      setIsOpen(false)
                      setSelectedRows([])
                    })
                    .catch(res => {
                      console.error(res)

                      Notification({
                        message: 'Could not update',
                        type: 'danger',
                        title: 'Error',
                      })
                    })
                : reject({
                    refetchQueries: [
                      getOperationName(query.GET_ORGANISATION_USERS),
                    ],
                    variables: {
                      id: selectedRows,
                      organisationId: organisationId,
                    },
                  })
                    .then(() => {
                      setIsOpen(false)
                      setSelectedRows([])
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
          modalIsOpen={modalIsOpen}
          setIsOpen={setIsOpen}
          title={`Are you sure you want to ${userQuery} these users? `}
        />
      ) : (
        <SelectInformation modalIsOpen={modalIsOpen} setIsOpen={setIsOpen} />
      )}
    </>
  )
}
