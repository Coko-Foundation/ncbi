/* eslint-disable no-unused-vars */
/* eslint-disable no-param-reassign */
/* eslint-disable no-shadow */
/* eslint-disable react/prop-types */
import React, { useEffect, useState } from 'react'
import { useMutation } from '@apollo/client'
import { getOperationName } from '@apollo/client/utilities'

import styled from 'styled-components'
import { isEmpty } from 'lodash'
import query from '../graphql'
import {
  ActionBar,
  ButtonGroup,
  Button,
  Notification,
  FixedLoader,
  Spinner,
} from '../../../components'
import ConfirmPublishing from './ConfirmPublishing'
import FeedBack from './FeedBack'
import ConfirmReviewPublishModal from './ConfirmReviewPublish'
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

const Preview = ({ book, values, canPublish }) => {
  const [previewLink, setLink] = useState(null)

  const [confimIsOpen, setConfimIsOpen] = useState(false)
  const [reviewConfirmIsOpen, setReviewConfirmIsOpen] = useState(false)

  const [publishBookComponent, { loading: publishing }] = useMutation(
    query.BOOK_COMPONENT_PUBLISH,
  )

  const publishBookcompFn = () => {
    return publishBookComponent({
      refetchQueries: [getOperationName(query.GET_BOOK_USERS)],
      variables: {
        bookComponent: [values.id],
      },
    })
      .then(() => {
        setConfimIsOpen(false)
        setReviewConfirmIsOpen(false)
      })
      .catch(e => {
        Notification({
          type: 'danger',
          message: e.message || "Can't publish",
          title: 'Error',
        })
      })
  }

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

  useEffect(() => {
    values.metadata.url && setLink(values.metadata.url)
  }, [values])

  let previewTabText = ''
  const { status: bcStatus, convertedFile, sourceFiles } = values

  const inReviewConverting = () => {
    if (bcStatus === 'in-review') {
      return (
        [('converting', 'loading-preview')].includes(
          sourceFiles[0].status || null,
        ) ||
        [('converting', 'loading-preview')].includes(
          convertedFile[0].status || null,
        )
      )
    }

    return false
  }

  let hasPreviewLink = !isEmpty(values.metadata.url)

  switch (bcStatus) {
    case 'converting':
    case 'loading-preview':
      previewTabText = 'Preview will display when file loads successfully.'
      hasPreviewLink = false
      break

    case 'in-review':
      if (
        (convertedFile?.length > 0 &&
          [('converting', 'loading-preview')].includes(
            convertedFile[0].status,
          )) ||
        (sourceFiles?.length > 0 &&
          [('converting', 'loading-preview')].includes(sourceFiles[0].status))
      ) {
        previewTabText = 'Preview will display when file loads successfully.'
        hasPreviewLink = false
      }

      break
    case 'loading-errors':
    case 'conversion-errors':
      previewTabText =
        'No preview available. Resolve errors to generate the preview.'

      hasPreviewLink = false

      break
    case 'new-upload':
    case 'new-version':
      previewTabText =
        book.workflow !== 'pdf'
          ? 'Submit files for conversion to generate the preview'
          : 'Submit files for tagging to generate the preview'

      hasPreviewLink = false

      break

    default:
      if (
        (sourceFiles.length &&
          ['converting', 'loading-preview'].includes(sourceFiles[0].status)) ||
        (convertedFile.length &&
          ['converting', 'loading-preview'].includes(convertedFile[0].status))
      ) {
        previewTabText = 'Preview will display when file loads successfully.'
        // hasPreviewLink = false
      } else {
        previewTabText = ''
      }
  }

  let previewContent = <NoPreviewNote>{previewTabText}</NoPreviewNote>

  const disablePublish = () => {
    // if we have preview link
    if (hasPreviewLink) {
      return (
        ![
          'published',
          'in-review',
          'preview',
          'approved',
          'publish-failed',
        ].includes(bcStatus) || inReviewConverting()
      )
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

  const disabledOptions = {
    requestReview: !['preview', 'approve'].includes(bcStatus),
    revise:
      !['in-review', 'preview'].includes(bcStatus) || inReviewConverting(),
    approve:
      !['in-review', 'preview'].includes(bcStatus) || inReviewConverting(),
  }

  return (
    <Wrapper>
      <PreviewWrapper>{previewContent}</PreviewWrapper>
      <ActionBar
        leftComponent={
          <ButtonGroup>
            {canPublish && (
              <Button
                dataTestId="book-comp-publish"
                disabled={publishing || disablePublish()}
                onClick={() => {
                  values.status === 'in-review'
                    ? setReviewConfirmIsOpen(true)
                    : setConfimIsOpen(true)
                }}
                status="primary"
              >
                {publishing ? 'Publishing...' : 'Publish'}
              </Button>
            )}
          </ButtonGroup>
        }
        rightComponent={
          <FeedBack
            book={book}
            bookComponent={values}
            data-test-id="book-component-feedback"
            disableOptions={disabledOptions}
            key="3"
            primary
          />
        }
      />
      <ConfirmReviewPublishModal
        componentTitle={values?.title}
        data={getReviewData()}
        modalIsOpen={reviewConfirmIsOpen}
        publishing={publishing}
        setIsOpen={setReviewConfirmIsOpen}
      />
      <ConfirmPublishing
        bookComponents={values ? [values] : []}
        modalIsOpen={confimIsOpen}
        publishBookComponent={publishBookcompFn}
        publishing={publishing}
        setIsOpen={setConfimIsOpen}
      />
      {publishing && (
        <FixedLoader>
          <Spinner />

          <span>Publishing ...</span>
        </FixedLoader>
      )}
    </Wrapper>
  )
}

export default Preview
