/* eslint-disable react/prop-types */
import React, { useContext } from 'react'
import PropTypes from 'prop-types'
import styled from 'styled-components'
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
import ConstantsContext from '../../../client/app/constantsContext'

const Root = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
`

/**
 * A component that can shows  Status of book and book components
 */
const Status = ({ status, ...props }) => {
  let icon, text
  const { s } = useContext(ConstantsContext)
  const [
    Error, // 1
    Errors, // 2
    Query, // 3
    Warning, // 4
    Submitter, // 5
    Bookshelf, // 6
    BookshelfSubmitter, // 7
    TechnicalReview, // 8
    InProduction, // 9
    NewFtp, // 10
    Preview, // 11
    InReview, // 12
    Revise, // 13
    Approve, // 14
    Published, // 15
    ReadyToPublish, // 16
    Archived, // 17
  ] = [
    ['error', 'status.error'], // 1
    ['errors', 'status.errors'], // 2
    ['query', 'status.query'], // 3
    ['warning', 'status.warning'], // 4
    ['submitter', 'status.submitter'], // 5
    ['bookshelf', 'status.bookshelf'], // 6
    ['bookshelfSubmitter', 'status.bookshelfSubmitter'], // 7
    ['technicalReview', 'status.technicalReview'], // 8
    ['inProduction', 'status.inProduction'], // 9
    ['newFtp', 'status.newFtp'], // 10
    ['preview', 'status.preview'], // 11
    ['in-review', 'status.inReview'], // 12
    ['revise', 'status.revise'], // 13
    ['approve', 'status.approve'], // 14
    ['published', 'status.published'], // 15
    ['pre-published', 'status.pre-published'], // 16
    ['archived', 'status.archived'], // 17
  ]

  switch (status) {
    case Error[0]:
      icon = <ErrorIcon />
      text = s(Error[1])
      break
    case Errors[0]:
      icon = <ErrorIcon />
      text = s(Query[1])
      break

    case Query[0]:
      icon = <QueryIcon />
      text = s(Query[1])
      break
    case Warning[0]:
      icon = <WarningIcon />
      text = s(Warning[1])
      break
    case Submitter[0]:
      icon = <ErrorIcon />
      text = s(Submitter[1])
      break
    case Bookshelf[0]:
      icon = <ErrorIcon />
      text = s(Bookshelf[1])
      break
    case BookshelfSubmitter[0]:
      icon = <ErrorIcon />
      text = s(BookshelfSubmitter[1])
      break
    case TechnicalReview[0]:
      icon = <TechnicalReviewIcon />
      text = s(TechnicalReview[1])
      break
    case InProduction[0]:
      icon = <InProductionIcon />
      text = s(InProduction[1])
      break
    case NewFtp[0]:
      icon = <NewFtpIcon />
      text = s(NewFtp[1])
      break
    case Preview[0]:
      icon = <PreviewIcon />
      text = s(Preview[1])
      break

    case InReview[0]:
      text = s(InReview[1])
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
    case Revise[0]:
      icon = <ReviseIcon />
      text = s(Revise[1])
      break
    case Approve[0]:
      icon = <ApproveIcon />
      text = s(Approve[1])
      break
    case Published[0]:
      icon = <PublishedIcon />
      text = s(Published[1])
      break
    case ReadyToPublish[0]:
      icon = <ReadyToPublishIcon />
      text = s(ReadyToPublish[1])
      break
    case Archived[0]:
      icon = <ArchivedIcon />
      text = s(Archived[1])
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
