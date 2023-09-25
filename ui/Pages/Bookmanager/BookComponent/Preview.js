/* eslint-disable no-unused-vars */
/* eslint-disable no-param-reassign */
/* eslint-disable no-shadow */
/* eslint-disable react/prop-types */
import React, { useEffect, useState } from 'react'
import { useMutation } from '@apollo/client'
import { getOperationName } from '@apollo/client/utilities'

import styled from 'styled-components'
import isEmpty from 'lodash/isEmpty'
import query from '../graphql'
import {
  ActionBar,
  ButtonGroup,
  Button,
  Notification,
  FixedLoader,
  Spinner,
  Information,
} from '../../../components'
import ConfirmPublishing from './ConfirmPublishing'
import ConfirmReviewPublishModal from './ConfirmReviewPublish'
import MoveComponents from '../../../components/MoveComponents'
import PermissionsGate from '../../../common/PermissionsGate'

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

const allowedStatusesToMove = [
  'loading-preview',
  'loading-errors',
  'preview',
  'conversion-errors',
  'publish-failed',
  'published',
]

const Preview = props => {
  const {
    bookBodyDivision,
    bookId,
    canPublish,
    collectionSourceType = '',
    componentDivisionId,
    componentErrors,
    componentId,
    componentReviewResponse,
    componentStatus,
    componentTitle,
    convertedFile,
    enableUpload,
    FeedBack, // component
    groupChaptersInParts,
    isBookOrderedManually,
    isComponentInDivisionTopLevel,
    isLatestVersion,
    isWholeBook = false,
    listOfPartsOfBook,
    moveLoading,
    onMoveSearch,
    onReorder,
    parentPartsOfComponent,
    searchMoveComponentsData,
    searchMoveComponentsLoading,
    sourceFiles,
    sourceType = '',
    url,
    versionName,
    workflow,
  } = props

  const [previewLink, setLink] = useState(null)
  const [confirmIsOpen, setConfirmIsOpen] = useState(false)
  const [reviewConfirmIsOpen, setReviewConfirmIsOpen] = useState(false)
  const [bookSourceTypeModal, setBookSourceTypeModalIsOpen] = useState(false)

  const bodyDivisionId = bookBodyDivision?.id

  const {
    GET_BOOK_USERS,
    BOOK_COMPONENT_PUBLISH,
    UPDATE_BOOK_COMPONENT_ORDER,
    REPEAT_BOOK_COMPONENT,
  } = query

  const [publishBookComponent, { loading: publishing }] = useMutation(
    BOOK_COMPONENT_PUBLISH,
  )

  const publishBookcompFn = () => {
    return publishBookComponent({
      refetchQueries: [getOperationName(query.GET_BOOK_USERS)],
      variables: {
        bookComponent: [componentId],
      },
    })
      .then(() => {
        setConfirmIsOpen(false)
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

  const handlePublish = () => {
    if (!!sourceType || !!collectionSourceType) {
      setBookSourceTypeModalIsOpen(false)

      componentStatus === 'in-review'
        ? setReviewConfirmIsOpen(true)
        : setConfirmIsOpen(true)
    } else {
      setBookSourceTypeModalIsOpen(true)
    }
  }

  const handleReorder = ({ componentIds, targetId, action, partId }) => {
    onReorder(componentIds, targetId, action, partId)
  }

  const [updateBookComponentOrder, { loading: updatingOrder }] = useMutation(
    UPDATE_BOOK_COMPONENT_ORDER,
  )

  const [repeatBookComponent, { loading: loadingRepeat }] = useMutation(
    REPEAT_BOOK_COMPONENT,
  )

  const updatePlacement = ({ selectedParts }) => {
    const finalPostObject = {
      bookId,
      divisionId: bodyDivisionId,
      ids: [componentId],
      index: 0,
      partId: selectedParts.includes(bodyDivisionId) ? null : selectedParts[0],
    }

    return updateBookComponentOrder({
      refetchQueries: [{ query: GET_BOOK_USERS, variables: { id: bookId } }],
      variables: finalPostObject,
    }).catch(res => {
      console.error(res)

      Notification({
        message: 'Could not update',
        type: 'danger',
        title: 'Error',
      })
    })
  }

  const repeatChapters = ({ selectedParts }) => {
    const finalPostObject = {
      bookId,
      componentId,
      partIds: selectedParts,
    }

    return repeatBookComponent({
      refetchQueries: [{ query: GET_BOOK_USERS, variables: { id: bookId } }],
      variables: finalPostObject,
    }).catch(res => {
      console.error(res)

      Notification({
        message: 'Could not update',
        type: 'danger',
        title: 'Error',
      })
    })
  }

  const isAllowedToMove =
    componentDivisionId === bodyDivisionId &&
    allowedStatusesToMove.includes(componentStatus)

  const isAllowedToRepeatChapters =
    isAllowedToMove && parentPartsOfComponent.length > 0

  const { approvedUsers, pendingUsers, revisedUsers } = componentReviewResponse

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
    url && setLink(url)
  }, [componentId])

  let previewTabText = ''

  const inReviewConverting = () => {
    if (componentStatus === 'in-review') {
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

  let hasPreviewLink = !isEmpty(url)

  switch (componentStatus) {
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
    case 'new-book':
    case 'new-upload':
    case 'new-version':
      previewTabText =
        workflow !== 'pdf'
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

  const latestVersion = (
    <NoPreviewNote>
      {' '}
      Previews are only supported for the latest version
    </NoPreviewNote>
  )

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
        ].includes(componentStatus) || inReviewConverting()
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
    requestReview: !['preview', 'approve'].includes(componentStatus),
    revise:
      !['in-review', 'preview'].includes(componentStatus) ||
      inReviewConverting(),
    approve:
      !['in-review', 'preview'].includes(componentStatus) ||
      inReviewConverting(),
  }

  return (
    <Wrapper>
      <PreviewWrapper>
        {
          // eslint-disable-next-line no-nested-ternary
          !isWholeBook
            ? previewContent
            : isLatestVersion
            ? previewContent
            : latestVersion
        }
      </PreviewWrapper>
      <ActionBar
        leftComponent={
          <ButtonGroup>
            {canPublish && (
              <PermissionsGate
                scopes={[
                  isWholeBook ? 'publish-book' : 'publish-book-component',
                ]}
              >
                <Button
                  data-test-id="book-comp-publish"
                  disabled={
                    publishing ||
                    disablePublish() ||
                    // eslint-disable-next-line no-nested-ternary
                    (!isWholeBook
                      ? false
                      : !isLatestVersion
                      ? enableUpload
                      : '')
                  }
                  onClick={() => handlePublish()}
                  status="primary"
                >
                  {publishing ? 'Publishing...' : 'Publish'}
                </Button>
              </PermissionsGate>
            )}
            <Information
              hideModal={() => setBookSourceTypeModalIsOpen(false)}
              isOpen={bookSourceTypeModal}
              title="Complete the required 'Book Source type' field in the Book Metadata, and then come back to this action."
              type="warning"
            />
            {groupChaptersInParts && (
              <PermissionsGate scopes={['order-by-drag-drop', 'move-book-to']}>
                <MoveComponents
                  autoSorted={!isBookOrderedManually}
                  bodyId={bodyDivisionId}
                  divisionId={componentDivisionId}
                  groupInParts={groupChaptersInParts}
                  isDisabled={!isAllowedToMove}
                  isLoading={updatingOrder}
                  key="move-book-component"
                  listOfParts={searchMoveComponentsData}
                  loadingParts={searchMoveComponentsLoading || moveLoading}
                  onReorder={handleReorder}
                  onSearch={onMoveSearch}
                  selectedBookComponents={[
                    { id: componentId, title: componentTitle },
                  ]}
                  updatePlacement={updatePlacement}
                />

                <MoveComponents
                  bodyId={bodyDivisionId}
                  isDisabled={!isAllowedToRepeatChapters}
                  isLoading={loadingRepeat}
                  isSelectedRowInDivisionTopLevel={
                    isComponentInDivisionTopLevel
                  }
                  key="repeat-book-component"
                  listOfParts={listOfPartsOfBook}
                  repeatChapters
                  selectedBookComponents={[
                    { id: componentId, title: componentTitle },
                  ]}
                  updatePlacement={repeatChapters}
                />
              </PermissionsGate>
            )}
          </ButtonGroup>
        }
        rightComponent={FeedBack}
      />

      <ConfirmReviewPublishModal
        componentTitle={componentTitle}
        data={getReviewData()}
        modalIsOpen={reviewConfirmIsOpen}
        publishing={publishing}
        setIsOpen={setReviewConfirmIsOpen}
      />

      <ConfirmPublishing
        bookComponents={
          componentId
            ? [
                {
                  id: componentId,
                  versionName,
                  status: componentStatus,
                  title: componentTitle,
                  errors: componentErrors,
                },
              ]
            : []
        }
        modalIsOpen={confirmIsOpen}
        publishBookComponent={publishBookcompFn}
        publishing={publishing}
        setIsOpen={setConfirmIsOpen}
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
