/* eslint-disable no-restricted-globals */
/* eslint-disable no-param-reassign */
/* eslint-disable no-shadow */
/* eslint-disable react/prop-types */
/* eslint-disable no-unused-vars */
import React, { useEffect, useState } from 'react'
import { useMutation } from '@apollo/client'
import styled from 'styled-components'
import query from '../graphql'
import { ActionBar, ButtonGroup, Button } from '../../../components'
import ConfirmPublishing from './ConfirmPublishing'
import FeedBack from './FeedBack'
import ReadyToPublishModal from './ReadyToPublishModal'
import { getBookComponentReviewResponse } from '../../../common/utils'

const Wrapper = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;
`

const PreviewWrapper = styled.div`
  flex-grow: 1;
`

const NoPreviewNote = styled.div`
  align-content: center;
  align-items: center;
  align-self: center;
  display: flex;
  justify-content: center;
`

const disableReadyToPublish = bc => {
  let isDisable =
    bc?.status === 'published' ||
    bc?.status === 'pre-published' ||
    bc?.status === 'new-version' ||
    bc?.status === 'new-upload' ||
    bc?.status === 'error' ||
    bc?.status === 'converting' ||
    bc?.status === 'loading-preview'

  if (bc.fileVersions.length > 0) {
    isDisable =
      isDisable ||
      bc.fileVersions[0].status === 'error' ||
      bc.fileVersions[0].status === 'converting' ||
      bc.fileVersions[0].status === 'new-upload' ||
      bc.fileVersions[0].status === 'loading-preview'
  }

  return isDisable
}

const Preview = ({ book, values, canPublish }) => {
  location.hash = 'preview'

  const [readyToPublishComponents, { error }] = useMutation(
    query.BOOK_COMPONENT_READY_TO_PUBLISH,
  )

  const [previewLink, setLink] = useState(null)

  const [modalIsOpen, setIsOpen] = useState(false)

  const {
    approvedUsers,
    pendingUsers,
    revisedUsers,
  } = getBookComponentReviewResponse({
    component: values,
    bookTeams: book.teams,
  })

  const blockingLength =
    revisedUsers.length >= pendingUsers.length
      ? revisedUsers.length
      : pendingUsers.length

  // Data and columns for Ready to publish
  const columns = [
    {
      dataKey: 'approved',
      label: 'Approved',
    },
    {
      dataKey: 'revise',
      label: 'Revise',
    },
    {
      dataKey: 'pending',
      label: 'Pending decision',
    },
  ]

  const getReviewData = () => {
    const reviewData = []

    const approvedLength = approvedUsers.length

    const dataLenth =
      approvedLength >= blockingLength ? approvedLength : blockingLength

    for (let i = 0; i < dataLenth; i += 1) {
      reviewData.push({
        approved: approvedUsers[i]?.name || '',
        revise: revisedUsers[i]?.name || '',
        pending: pendingUsers[i]?.name || '',
      })
    }

    return reviewData
  }

  const setReadyToPublish = () => {
    readyToPublishComponents({
      update: (store, { data: { readyToPublishComponents } }) => {
        const data = store.readQuery({
          query: query.GET_BOOK_COMPONENT,
          variables: { id: values.bookComponentVersionId },
        })

        const updatedData = {
          ...data.getBookComponent,
          ...readyToPublishComponents[0],
        }
        // Write our data back to the cache.

        store.writeQuery({
          data: { getBookComponent: updatedData },
          query: query.GET_BOOK_COMPONENT,
          variables: { id: values.id },
        })
      },
      variables: {
        bookComponents: [
          {
            id: values.id,
            status: 'pre-published',
          },
        ],
      },
    })
  }

  useEffect(() => {
    if (values?.fileVersions.length > 0) {
      setLink(values.fileVersions[0].metadata.url)
    }
  }, [values?.fileVersions])

  let previewTabText = ''
  const { status: bcStatus, fileVersions } = values

  // book component status = "In review" and file status = "Loading preview"
  const isLoadingPreview =
    bcStatus === 'loading-preview' ||
    (bcStatus === 'in-review' &&
      fileVersions.length > 0 &&
      fileVersions[0].status === 'loading-preview')

  const isinReviewConverting =
    bcStatus === 'converting' ||
    (bcStatus === 'in-review' &&
      fileVersions.length > 0 &&
      fileVersions[0].status === 'converting')

  const isConverting =
    bcStatus === 'converting' ||
    (fileVersions.length > 0 && fileVersions[0].status === 'converting')

  if (isLoadingPreview || isConverting) {
    previewTabText = 'Preview will display when file loads successfully.'
  } else if (bcStatus === 'error') {
    previewTabText =
      'No preview available. Resolve errors to generate the preview.'
  } else if (bcStatus === 'new-version') {
    previewTabText = 'Upload a file to generate a preview.'
  }

  if (bcStatus === 'new-upload') {
    previewTabText =
      book.workflow !== 'pdf'
        ? 'Submit files for conversion to generate the preview'
        : 'Submit files for tagging to generate the preview'
  }

  let previewContent = <NoPreviewNote>{previewTabText}</NoPreviewNote>

  const hasPreviewLink = previewLink !== '' && previewLink !== null

  const disablePublish = () => {
    // if we have preview link
    if (hasPreviewLink) {
      return !book.settings.requireApprovalPreview
        ? values?.status === 'pre-published'
        : values?.status === 'preview'
    }

    return true
  }

  if (hasPreviewLink) {
    previewContent = (
      <iframe
        frameBorder="0"
        marginHeight="0"
        marginWidth="0"
        // onLoad={setLoading(false)}
        src={previewLink}
        style={{ height: '100%' }}
        title="prev"
        width="100%"
      />
    )
  }

  return (
    <Wrapper>
      <PreviewWrapper>{previewContent}</PreviewWrapper>

      <ActionBar
        leftComponent={
          <ButtonGroup>
            {canPublish && (
              <ConfirmPublishing
                book={book}
                bookComponents={values ? [values] : []}
                data-test-id="publishin-bc"
                disabled={disablePublish()}
                key="1"
                status="primary"
              />
            )}

            {book?.settings?.requireApprovalPreview && (
              <Button
                data-test-id="ready-to-publishin-bc"
                disabled={disableReadyToPublish(values)}
                key="2"
                onClick={() => {
                  if (values?.status === 'in-review') {
                    if (blockingLength > 0) {
                      setIsOpen(true)
                    } else {
                      setReadyToPublish()
                    }
                  } else if (
                    values?.status !== 'published' ||
                    values?.status !== 'converting' ||
                    values?.status !== 'errors' ||
                    values?.status !== 'new-version'
                  ) {
                    setReadyToPublish()
                  }
                }}
              >
                Ready to publish
              </Button>
            )}
          </ButtonGroup>
        }
        rightComponent={
          <FeedBack
            book={book}
            bookComponent={values}
            data-test-id="book-component-feedback"
            disabled={values?.status === 'new-version'}
            disableOptions={isLoadingPreview || isinReviewConverting}
            key="3"
            primary
          />
        }
      />

      <ReadyToPublishModal
        columns={columns}
        componentTitle={values?.title}
        confirmAction={setReadyToPublish}
        data={getReviewData()}
        hideModal={() => setIsOpen(false)}
        modalIsOpen={modalIsOpen}
        setIsOpen={setIsOpen}
        title="Ready to publish"
      />
    </Wrapper>
  )
}

export default Preview
