/* eslint-disable no-param-reassign */
/* eslint-disable no-debugger */
/* eslint-disable react/prop-types */
import React, { useState, useRef, useContext } from 'react'
import { useMutation } from '@apollo/client'
import { getOperationName } from '@apollo/client/utilities'
import { Button } from '@pubsweet/ui'
import { th } from '@pubsweet/ui-toolkit'

import {
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
  ModalMenu,
  Notification,
  IconButton,
} from '../../../../components'
import { UserForm } from '../Form'
import query from '../../graphql'
import ConstantsContext from '../../../../../app/constantsContext'

export default ({ editMode, rowData, setRowData }) => {
  const [modalIsOpen, setIsOpen] = useState(true)
  const modalRef = useRef(null)
  // const [userForm, setFormData] = useState(rowData)

  const [updateNcbiUser] = useMutation(query.UPDATE_USER)
  const [verify] = useMutation(query.VERIFY_USER)
  const [reject] = useMutation(query.REJECT_USER)
  const { s } = useContext(ConstantsContext)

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
    <>
      <Modal isOpen={modalIsOpen}>
        <ModalHeader hideModal={() => closeModal()}>
          {editMode && rowData.status === 'unverified'
            ? s('form.pendingUserRequest')
            : `${rowData.givenName || ''} ${rowData.surname || ''}`}
        </ModalHeader>
        <ModalMenu
          current={rowData.data[rowData.index].givenName}
          next={nextProp}
          nextUser={
            rowData.index + 1 < rowData.data.length
              ? rowData.data[rowData.index + 1].givenName
              : ''
          }
          prev={prevProp}
          prevUser={
            rowData.index - 1 >= 0
              ? rowData.data[rowData.index - 1].givenName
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
              <IconButton
                data-test-id="accept-user-modal"
                heightSize={5}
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
                    })
                  }
                }}
                primary
              >
                Accept user
              </IconButton>
              <IconButton
                danger
                data-test-id="reject-user-modal"
                heightSize={5}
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
                    })

                    closeModal()
                  }
                }}
              >
                Reject user
              </IconButton>
            </>
          ) : (
            <>
              <Button
                data-test-id="saveUserModal"
                onClick={() => {
                  const formData = modalRef.current.triggerSave(rowData)

                  if (formData) {
                    updateNcbiUser({
                      refetchQueries: [
                        getOperationName(query.GET_ORGANISATION_USERS),
                      ],
                      variables: {
                        id: rowData.id,
                        input: formData,
                      },
                    })

                    closeModal()

                    const message = s('notifications.succesUpdateUser').replace(
                      '$name',
                      formData.givenName,
                    )

                    Notification({ message })
                  }
                }}
                primary
                size="small"
              >
                {s('form.save')}
              </Button>
            </>
          )}
          <Button
            color={th('colorPrimary')}
            onClick={() => closeModal()}
            outline
            size="small"
          >
            {s('form.cancel')}
          </Button>
        </ModalFooter>
      </Modal>
    </>
  )
}
