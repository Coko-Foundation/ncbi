/* eslint-disable sort-keys */
/* eslint-disable no-debugger */
/* eslint-disable prettier/prettier */
/* eslint-disable react/prop-types */
import React, { useState, useContext, useRef, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { useMutation } from '@apollo/client'
import { getOperationName } from '@apollo/client/utilities'
import { Steps } from '@pubsweet/ui'
import styled from 'styled-components'
import {
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
  Notification,
  ConfirmAlert,
  Button,
} from '../../../components'
import { CollectionStep1, CollectionStep2 } from '../Form'
import query from '../graphql'
import ConstantsContext from '../../../../app/constantsContext'

const StepsWrapper = styled.div`
  display: flex;
  justify-content: space-around;
`

export default ({ organization }) => {
  const [modalIsOpen, setIsOpen] = useState(false)
  const modalRef = useRef(null)
  const [createCollection] = useMutation(query.CREATE_COLLECTION)
  const { organizationid } = useParams()

  const [currentStep, setStep] = useState(0)
  const { s } = useContext(ConstantsContext)

  useEffect(() => {
    if (!modalIsOpen) setStep(0)
  }, [modalIsOpen])

  const saveData = async data => {
    await createCollection({
      variables: { input: { organisationId: organizationid, ...data } },
      refetchQueries: [getOperationName(query.GET_DASHBOARD)],
    })
      .catch(res => {})
      .finally(res => {})

    Notification({
      message: (
        <>
          Created collection: <br />
          <i>{data.title}</i>
        </>
      ),
    })

    setIsOpen(false)
  }

  const { collections } = organization?.settings

  return (
    <>
      {collections && (
        <Button
          data-test-id="create-colection-dashboard"
          onClick={() => setIsOpen(true)}
          outlined
          status="primary"
        >
          New Collection
        </Button>
      )}
      <Modal isOpen={modalIsOpen}>
        <ModalHeader hideModal={() => setIsOpen(false)}>
          New collection
        </ModalHeader>
        <ModalBody>
          <StepsWrapper>
            <Steps currentStep={currentStep} margin="40px 50px">
              <Steps.Step title="Title Information " />
              <Steps.Step title={`${s('book.publishingSettings')}`} />
            </Steps>
          </StepsWrapper>
          {currentStep === 0 && <CollectionStep1 formikFormRef={modalRef} />}
          {currentStep === 1 && (
            <CollectionStep2
              formikFormRef={modalRef}
              funderOrg={organization.settings.type === 'funder'}
            />
          )}
        </ModalBody>
        <ModalFooter>
          {currentStep === 1 && (
            <Button
              data-test-id="save-new-collection"
              onClick={async () => {
                const data = await modalRef.current.triggerSave()

                if (data) {
                  ConfirmAlert({
                    title: 'Are you sure your publishing settings are correct?',
                    message:
                      'Only System Admins can change these settings after the collection is created',
                    onConfirm: () => saveData(data),
                  })
                }
              }}
              status="primary"
            >
              Save
            </Button>
          )}
          {currentStep === 0 && (
            <Button
              onClick={async () => {
                const data = await modalRef.current.triggerSave()

                if (data) {
                  // todo: save data
                  if (currentStep < 2) {
                    setStep(currentStep + 1)
                  }
                }
              }}
              status="primary"
            >
              Next
            </Button>
          )}
          <Button
            data-test-id="cancel-new-collection"
            onClick={() => setIsOpen(false)}
            outlined
            status="primary"
          >
            Cancel
          </Button>
        </ModalFooter>
      </Modal>
    </>
  )
}
