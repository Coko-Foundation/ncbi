/* eslint-disable react/prop-types */
/* eslint-disable no-unused-vars */
/* eslint-disable react/no-array-index-key */
import React from 'react'
import PropTypes from 'prop-types'
import styled from 'styled-components'
import { Icon } from '@pubsweet/ui'
import { override, th } from '@pubsweet/ui-toolkit'
import {
  WarningIcon,
  QueryIcon,
  ErrorIcon,
  ApproveIcon,
  ReviewIcon,
  ReviseIcon,
  PreviewIcon,
  TechnicalReviewIcon,
  PublishedIcon,
  ReadyToPublishIcon,
  ArchivedIcon,
  InProductionIcon,
  NewFtpIcon,
} from '../components'

const Root = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  ${override('ui.Status')};
`

const [
  Error,
  Errors,
  Query,
  Warning,
  Submitter,
  Bookshelf,
  BookshelfSubmitter,
  TechnicalReview,
  InProduction,
  NewFtp,
  Preview,
  RequestReview,
  InReview,
  Revise,
  Approve,
  Published,
  ReadyToPublish,
  Archived,
] = [
  'error',
  'errors',
  'query',
  'warning',
  'submitter',
  'bookshelf',
  'bookshelfSubmitter',
  'technicalReview',
  'inProduction',
  'newFtp',
  'preview',
  'requestReview',
  'in-review',
  'revise',
  'approve',
  'published',
  'readyToPublish',
  'archived',
]
/**
 * A component that can shows  Status of book and book components
 */
const Status = ({ status, ...props }) => {
  let icon, text

  switch (status) {
    case Error:
      icon = <ErrorIcon />
      text = 'Error'
      break
    case Errors:
      icon = <ErrorIcon />
      text = 'Errors'
      break

    case Query:
      icon = <QueryIcon />
      text = 'Query'
      break
    case Warning:
      icon = <WarningIcon />
      text = 'Warning'
      break
    case Submitter:
      icon = <ErrorIcon />
      text = 'Submitter'
      break
    case Bookshelf:
      icon = <ErrorIcon />
      text = 'Bookshelf'
      break
    case BookshelfSubmitter:
      icon = <ErrorIcon />
      text = 'Bookshelf/Submitter'
      break
    case TechnicalReview:
      icon = <TechnicalReviewIcon />
      text = 'Technical Review'
      break
    case InProduction:
      icon = <InProductionIcon />
      text = 'In Production'
      break
    case NewFtp:
      icon = <NewFtpIcon />
      text = 'New FTP'
      break
    case Preview:
      icon = <PreviewIcon />
      text = 'Previewing'
      break
    case RequestReview:
      icon = <ReviewIcon />
      text = 'Review Requested'
      break
    case InReview:
      text = 'In Review'
      icon =
        props.revise && props.approved ? (
          <>
            {<ReviewIcon />} {text}
            {' | '}
            {props.approved} <ApproveIcon />
            {props.revise} <ReviewIcon />
          </>
        ) : (
          <ReviewIcon />
        )
      break
    case Revise:
      icon = <ReviseIcon />
      text = 'Revise'
      break
    case Approve:
      icon = <ApproveIcon />
      text = 'Approved'
      break
    case Published:
      icon = <PublishedIcon />
      text = 'Published'
      break
    case ReadyToPublish:
      icon = <ReadyToPublishIcon />
      text = 'Ready To Publish'
      break
    case Archived:
      icon = <ArchivedIcon />
      text = 'Archived'
      break
    default:
      icon = ''
      text = ''
  }

  return (
    <Root>
      {icon}
      {text}
    </Root>
  )
}

Status.propTypes = {
  status: PropTypes.string.isRequired,
}

Status.defaultProps = {}

export default Status
