/* eslint-disable no-param-reassign */
/* eslint-disable react/prop-types */
import React, { useState, useRef, useContext } from 'react'
import { useMutation } from '@apollo/client'
import { getOperationName } from '@apollo/client/utilities'

import {
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
  ModalMenu,
  Notification,
  Button,
  FixedLoader,
} from '../../../components'
import { getDisplayName } from '../../../common/utils'
import { UserForm } from '../Form'
import query from '../graphql'
import ConstantsContext from '../../../../app/constantsContext'

export default ({ editMode, rowData, setRowData }) => {
  const [modalIsOpen, setIsOpen] = useState(true)
  const modalRef = useRef(null)
  // const [userForm, setFormData] = useState(rowData)

  const [updateNcbiUser, { loading: loadingUpdate }] = useMutation(
    query.UPDATE_USER,
  )

  const [verify, { loading: loadingVerify }] = useMutation(query.VERIFY_USER)
  const [reject, { loading: loadingReject }] = useMutation(query.REJECT_USER)
  const { s } = useContext(ConstantsContext)
  const isLoading = loadingUpdate || loadingVerify || loadingReject
  // useEffect(() => {
  //   setFormData(rowData)
  // }, [rowData.status, rowData.id])

  const closeModal = () => {
    setRowData(null)
    setIsOpen(false)
  }

  const count = rowData.data.length - 1

  const prevProp =
    rowData.index !== 0
      ? e => {
          e.preventDefault()
          const prev = rowData.data[rowData.index - 1]

          setRowData({
            ...Object.assign(prev, {
              data: rowData.data,
              teams: rowData.teams,
              index: rowData.index - 1,
              organisation: rowData.organisation,
            }),
          })
        }
      : null

  const nextProp =
    count !== rowData.index
      ? e => {
          e.preventDefault()
          const next = rowData.data[rowData.index + 1]

          setRowData({
            ...Object.assign(next, {
              data: rowData.data,
              teams: rowData.teams,
              index: rowData.index + 1,
              organisation: rowData.organisation,
            }),
          })
        }
      : null

  return (
    <Modal isOpen={modalIsOpen}>
      <ModalHeader hideModal={() => closeModal()}>
        {editMode && rowData.status === 'unverified'
          ? s('form.pendingUserRequest')
          : getDisplayName(rowData)}
      </ModalHeader>
      <ModalMenu
        current={getDisplayName(rowData.data[rowData.index])}
        next={nextProp}
        nextUser={
          rowData.index + 1 < rowData.data.length
            ? getDisplayName(rowData.data[rowData.index + 1])
            : ''
        }
        prev={prevProp}
        prevUser={
          rowData.index - 1 >= 0
            ? getDisplayName(rowData.data[rowData.index - 1])
            : ''
        }
      />
      <ModalBody style={{ maxHeight: '40vh' }}>
        <UserForm
          formikFormRef={modalRef}
          organisation={rowData.organisation}
          values={rowData}
        />
      </ModalBody>
      <ModalFooter>
        {rowData?.status === 'unverified' ? (
          <>
            <Button
              data-test-id="accept-user-modal"
              disabled={isLoading}
              icon="check"
              onClick={async () => {
                const formData = modalRef.current.triggerSave()

                if (formData) {
                  await verify({
                    refetchQueries: [
                      getOperationName(query.GET_ORGANISATION_USERS),
                    ],
                    variables: {
                      id: [rowData.id],
                      organisationId: rowData.organisation.id,
                    },
                  }).catch(res => {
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
              Accept user
            </Button>
            <Button
              data-test-id="reject-user-modal"
              disabled={isLoading}
              icon="x"
              onClick={() => {
                const formData = modalRef.current.triggerSave()

                if (formData) {
                  reject({
                    refetchQueries: [
                      getOperationName(query.GET_ORGANISATION_USERS),
                    ],
                    variables: {
                      id: [rowData.id],
                      organisationId: rowData.organisation.id,
                    },
                  }).catch(res => {
                    console.error(res)

                    Notification({
                      message: 'Could not update',
                      type: 'danger',
                      title: 'Error',
                    })
                  })

                  closeModal()
                }
              }}
              status="danger"
            >
              Reject user
            </Button>
          </>
        ) : (
          <Button
            data-test-id="saveUserModal"
            disabled={isLoading}
            onClick={() => {
              const formData = modalRef.current.triggerSave(rowData)

              if (formData) {
                // eslint-disable-next-line no-console
                console.log(formData)

                updateNcbiUser({
                  refetchQueries: [
                    getOperationName(query.GET_ORGANISATION_USERS),
                  ],
                  variables: {
                    id: rowData.id,
                    input: formData,
                  },
                }).catch(res => {
                  console.error(res)

                  Notification({
                    message: 'Could not update',
                    type: 'danger',
                    title: 'Error',
                  })
                })

                closeModal()

                const message = s('notifications.succesUpdateUser').replace(
                  '$name',
                  formData.givenName,
                )

                Notification({ message })
              }
            }}
            status="primary"
          >
            {s('form.save')}
          </Button>
        )}
        <Button onClick={() => closeModal()} outlined status="primary">
          {isLoading ? 'Close' : s('form.cancel')}
        </Button>
      </ModalFooter>
      {isLoading && <FixedLoader title="Saving user..." />}
    </Modal>
  )
}
