/* eslint-disable no-restricted-globals */
/* eslint-disable no-param-reassign */
/* eslint-disable no-shadow */
/* eslint-disable react/prop-types */
/* eslint-disable no-unused-vars */
import React, { useEffect, useState } from 'react'
import { useMutation } from '@apollo/client'
import styled from 'styled-components'
import query from '../graphql'
import { ActionBar, ButtonGroup, IconButton } from '../../../components'
import ConfirmPublishing from './ConfirmPublishing'
import FeedBack from './FeedBack'
import ReadyToPublishModal from './ReadyToPublishModal'

const Wrapper = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;

  > div:first-child {
    flex-grow: 1;
  }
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
    bc?.status === 'newVersion' ||
    bc?.status === 'error' ||
    bc?.status === 'converting'

  if (bc.fileVersions.length > 0) {
    isDisable =
      isDisable ||
      bc.fileVersions[0].status === 'error' ||
      bc.fileVersions[0].status === 'converting'
  }

  return isDisable
}

const Preview = ({ book, values }) => {
  location.hash = 'preview'

  const [readyToPublishComponents, { error }] = useMutation(
    query.BOOK_COMPONENT_READY_TO_PUBLISH,
  )

  const [previewLink, setLink] = useState(null)

  const [modalIsOpen, setIsOpen] = useState(false)

  const bookReview = values.reviewsResponse
  const userRoles = values.teams.filter(item => item.role === 'Previewer')
  const users = userRoles[0]?.members.filter(user => user.status === 'enabled')

  const previewers = (users || []).map(function getUser(item) {
    return {
      id: item.user.id,
      name: `${item.user.givenName} ${item.user.surname}`,
    }
  })

  const approved = bookReview.filter(item => item.decision === 'approve')
  const revised = bookReview.filter(item => item.decision === 'requestChanges')
  const pending = bookReview.filter(item => item.decision === null)

  const approvedUsers = approved.map(item => ({
    name: (previewers.find(x => x.id === item.userId) || {}).name || '',
  }))

  const revisedUsers = revised.map(item => ({
    name: (previewers.find(x => x.id === item.userId) || {}).name || '',
  }))

  const pendingUsers = pending.map(item => ({
    name: (previewers.find(x => x.id === item.userId) || {}).name || '',
  }))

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

  if (
    values.status === 'converting' ||
    (values.fileVersions.length > 0 &&
      values.fileVersions[0].status === 'converting')
  ) {
    previewTabText = 'Preview will display when file converts successfully.'
  } else if (values?.status === 'error') {
    previewTabText =
      'No preview available. Resolve errors to generate the preview.'
  } else if (values?.status === 'newVersion') {
    previewTabText = 'Upload a file to generate a preview.'
  }

  let previewContent = <NoPreviewNote>{previewTabText}</NoPreviewNote>
  let notValidToPrePublish = true

  if (previewLink !== '' && previewLink !== null) {
    notValidToPrePublish = false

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
      {previewContent}
      <ActionBar
        leftComponent={
          <ButtonGroup>
            <ConfirmPublishing
              book={book}
              bookComponents={values ? [values] : []}
              data-test-id="save-book-component-metadata"
              disabled={
                notValidToPrePublish || !(values?.status === 'pre-published')
              }
              key="1"
              primary
            />

            <IconButton
              data-test-id="save-book-component-metadata"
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
                  values?.status !== 'newVersion'
                ) {
                  setReadyToPublish()
                }
              }}
              secondary
              size="small"
            >
              Ready to publish
            </IconButton>
          </ButtonGroup>
        }
        rightComponent={
          <FeedBack
            book={book}
            bookComponent={values}
            data-test-id="book-component-feedback"
            disabled={
              (notValidToPrePublish && values?.status !== 'in-review') ||
              values?.status === 'converting' ||
              values?.status === 'newVersion'
            }
            disableOptions={
              values?.status === 'in-review' &&
              values.fileVersions[0].status === 'converting'
            }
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
