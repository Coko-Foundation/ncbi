/* eslint-disable no-unused-vars */
/* eslint-disable react/prop-types */
import React, { useState, useContext, useRef, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { useMutation, useQuery } from '@apollo/client'
import { getOperationName } from '@apollo/client/utilities'
import { Steps } from '@pubsweet/ui'
import styled from 'styled-components'
import { omit, cloneDeep } from 'lodash'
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
import queryUpdate from '../../Bookmanager/graphql'

const StepsWrapper = styled.div`
  margin: 0 auto 30px auto;
  max-width: 600px;
`

export default ({ organization }) => {
  const [modalIsOpen, setIsOpen] = useState(false)
  const modalRef = useRef(null)

  const [
    createCollection,
    { loading: savingCollection, data: collectionData },
  ] = useMutation(query.CREATE_COLLECTION)

  // NOTE: get organisation has been moved to app
  const { refetch } = useQuery(query.GET_ORGANISATION, {
    variables: { id: organization.id },
  })

  const updateingCollection = false

  const [
    updateCollection,
    { loading: updateingCollectionSetting },
  ] = useMutation(queryUpdate.UPDATE_COLLECTION)

  const { organizationId } = useParams()

  const [currentStep, setStep] = useState(0)
  const { s } = useContext(ConstantsContext)

  useEffect(() => {
    if (!modalIsOpen) setStep(0)
  }, [modalIsOpen])

  const saveData = async data => {
    const oldData = omit(cloneDeep(data), [
      'settings.toc.fullBookCitations',
      'settings.author_manuscript',
      'settings.prepublication_draft',
    ])

    await createCollection({
      variables: { input: { organisationId: organizationId, ...oldData } },
      refetchQueries: [getOperationName(query.GET_DASHBOARD)],
    })
      .then(() => {
        Notification({
          message: (
            <>
              Created collection: <br />
              <i>{data.title}</i>
            </>
          ),
        })

        refetch()
        setStep(currentStep + 1)
      })
      .catch(res => {
        // const errDetail =
        //   res.graphQLErrors[0].extensions?.detail ||
        //   'Collection could not be created'

        Notification({
          type: 'danger',
          message: <div> Collection could not be created</div>,
        })
      })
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
          {s('form.newCollection')}
        </Button>
      )}
      <Modal isOpen={modalIsOpen}>
        <ModalHeader
          disableClose={
            currentStep === 1 ||
            savingCollection ||
            updateingCollection ||
            updateingCollectionSetting
          }
          hideModal={() => setIsOpen(false)}
        >
          {s('form.newCollection')}
        </ModalHeader>
        <ModalBody>
          <StepsWrapper>
            <Steps currentStep={currentStep} margin="40px 50px">
              <Steps.Step title={s('form.createcollection')} />
              <Steps.Step title={s('form.updatecollection')} />
            </Steps>
          </StepsWrapper>
          {currentStep === 0 && (
            <CollectionStep1
              formikFormRef={modalRef}
              organization={organization}
            />
          )}
          {currentStep === 1 && (
            <CollectionStep2
              collection={collectionData?.createCollection}
              formikFormRef={modalRef}
              // funderOrg={organization.settings.type.funder}
            />
          )}
        </ModalBody>
        <ModalFooter>
          {currentStep === 0 && (
            <Button
              disabled={savingCollection}
              onClick={async () => {
                const data = await modalRef.current.triggerSave()

                if (data) {
                  saveData(data)
                }
              }}
              status="primary"
            >
              {savingCollection ? 'Saving...' : s('form.next')}
            </Button>
          )}
          {currentStep === 1 && (
            <Button
              data-test-id="save-new-collection"
              disabled={updateingCollection || updateingCollectionSetting}
              onClick={async () => {
                const submitData = await modalRef.current.triggerSave()

                if (submitData) {
                  ConfirmAlert({
                    title: 'Are you sure your publishing settings are correct?',
                    message:
                      'Only System Admins can change these settings after the collection is created',
                    onConfirm: async () => {
                      collectionData.workflow !== 'word' &&
                        (await updateCollection({
                          refetchQueries: [
                            getOperationName(queryUpdate.GET_BOOK_USERS),
                          ],
                          variables: {
                            id: collectionData.createCollection.id,
                            input: submitData,
                          },
                        })
                          .then(() => {
                            setIsOpen(false)
                            setStep(0)
                          })
                          .catch(res => {
                            const errDetail =
                              res.graphQLErrors.length > 1 &&
                              res.graphQLErrors[0].message

                            Notification({
                              type: 'danger',
                              message: (
                                <div>Update was unsuccessful {errDetail}</div>
                              ),
                            })
                          }))

                      setIsOpen(false)
                    },
                  })
                }
              }}
              status="primary"
            >
              {updateingCollection || updateingCollectionSetting
                ? 'Saving...'
                : 'Save'}
            </Button>
          )}

          <Button
            data-test-id="cancel-new-collection"
            disabled={
              currentStep === 1 ||
              savingCollection ||
              updateingCollection ||
              updateingCollectionSetting
            }
            onClick={() => setIsOpen(false)}
            outlined
            status="primary"
          >
            {s('form.cancel')}
          </Button>
        </ModalFooter>
      </Modal>
    </>
  )
}
