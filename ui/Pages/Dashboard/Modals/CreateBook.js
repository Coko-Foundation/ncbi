/* eslint-disable react/prop-types */
import React, { useState, useRef } from 'react'
import { useMutation } from '@apollo/client'
import { getOperationName } from '@apollo/client/utilities'
import { omit } from 'lodash'
import { Steps } from '@pubsweet/ui'
import styled from 'styled-components'
import {
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
  Notification,
  Button,
  ConfirmAlert,
} from '../../../components'
// import ConstantsContext from '../../../../app/constantsContext'

import { BookStep1, BookStep2 } from '../Form'
import query from '../graphql'
import queryBookUpdate from '../../Bookmanager/graphql'

const StepsWrapper = styled.div`
  display: flex;
  justify-content: space-around;
`

export default ({ organization }) => {
  const [modalIsOpen, setIsOpen] = useState(false)
  const modalRef = useRef(null)

  const [createBook, { loading: savingBook, data: bookData }] = useMutation(
    query.CREATE_BOOK,
  )

  const [updateBookMetadata, { loading: updateingBook }] = useMutation(
    queryBookUpdate.UPDATE_BOOK,
  )

  const [currentStep, setStep] = useState(0)

  const saveBookData = async data => {
    await createBook({
      refetchQueries: [getOperationName(query.GET_DASHBOARD)],
      variables: {
        input: omit(data, [
          'settings.createdisplayPDFDownload',
          'settings.author_manuscript',
          'settings.published_pdf',
          'settings.prepublication_draft',
        ]),
      },
    })
      .then(() => {
        Notification({
          message: (
            <div>
              Created Book: <br />
              <i>{data.title}</i>
            </div>
          ),
        })

        setStep(currentStep + 1)
      })
      .catch(res => {
        console.error(typeof res, res)

        const errDetail =
          res.graphQLErrors[0].extensions.detail || res.graphQLErrors[0].message

        let errorMessage = ''

        if (typeof errDetail === 'string' || errDetail instanceof String) {
          errorMessage = `${errDetail}`.replace(/[<>]/g, "'")
        } else {
          const keys = Object.keys(errDetail)

          const messages = []

          if (keys.length > 0) {
            keys.forEach(item => {
              messages.push(res.graphQLErrors[0].extensions.detail[item])
            })
          }

          errorMessage = messages.join(x => `${x}<br/>`)
        }

        const notification = {
          message: errorMessage,
          type: 'danger',
          title: res.graphQLErrors[0]?.message,
        }

        Notification(notification)
      })
  }

  const { word, pdf, xml } = organization?.settings
  const showBook = word || pdf || xml
  return (
    <>
      {showBook && (
        <Button
          data-test-id="newBook"
          onClick={() => setIsOpen(true)}
          outlined
          status="primary"
        >
          New Book
        </Button>
      )}

      <Modal isOpen={modalIsOpen}>
        <ModalHeader
          disableClose={currentStep === 1 || savingBook || updateingBook}
          hideModal={() => {
            setStep(0)
            setIsOpen(false)
          }}
        >
          New Book
        </ModalHeader>

        <ModalBody>
          <StepsWrapper>
            <Steps currentStep={currentStep} margin="0px 0px 50px 0px">
              <Steps.Step title="Create book" />

              <Steps.Step title="Book settings" />
            </Steps>
          </StepsWrapper>

          {currentStep === 0 && (
            <BookStep1 formikFormRef={modalRef} organization={organization} />
          )}

          {currentStep === 1 && bookData?.createBook?.title && (
            <BookStep2
              book={bookData?.createBook}
              formikFormRef={modalRef}
              organizationType={organization?.settings.type}
            />
          )}
        </ModalBody>

        <ModalFooter>
          {currentStep === 1 && (
            <Button
              data-test-id="save-new-book"
              disabled={updateingBook}
              onClick={async () => {
                const data = await modalRef.current.triggerSave()

                if (data) {
                  const submitData = omit(data, ['book'])

                  if (
                    !data.book.settings.chapterIndependently &&
                    (submitData.settings.publishPdfDownload ||
                      submitData.settings.createdisplayPDFDownload)
                  ) {
                    submitData.settings.wholeBook = true
                  }

                  ConfirmAlert({
                    title: 'Are you sure your publishing settings are correct?',
                    message:
                      'Only System Admins can change these settings after the book is created',
                    onConfirm: async () => {
                      const ommitData = ['settings.createdisplayPDFDownload']

                      // CITATION TYPE
                      bookData.workflow !== 'word' &&
                        ommitData.push('settings.citationType')

                      await updateBookMetadata({
                        refetchQueries: [
                          getOperationName(query.GET_DASHBOARD),
                          getOperationName(queryBookUpdate.GET_BOOK_USERS),
                        ],
                        variables: {
                          id: data.book.id,
                          input: omit(submitData, ommitData),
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
                        })
                    },
                  })
                }
              }}
              status="primary"
            >
              {updateingBook ? 'Saving...' : 'Save'}
            </Button>
          )}

          {currentStep === 0 && (
            <Button
              disabled={savingBook}
              onClick={async () => {
                const data = await modalRef.current.triggerSave()
                const sumbitData = omit(data, ['settings.submitionType'])

                if (data) {
                  saveBookData(sumbitData)
                }
              }}
              status="primary"
            >
              {savingBook ? 'Saving...' : 'Next'}
            </Button>
          )}

          <Button
            data-test-id="cancel-new-book"
            disabled={currentStep === 1 || savingBook || updateingBook}
            onClick={() => {
              setStep(0)
              setIsOpen(false)
            }}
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
