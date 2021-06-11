/* eslint-disable no-param-reassign */
/* eslint-disable object-shorthand */
/* eslint-disable no-unused-vars */
/* eslint-disable sort-keys */
/* eslint-disable react/prop-types */
/* eslint-disable no-unused-expressions */
import React, { useState } from 'react'
import { useMutation } from '@apollo/client'
import { getOperationName } from '@apollo/client/utilities'
import { Icon, Radio, ErrorText } from '@pubsweet/ui'
import { MentionsInput, Mention } from 'react-mentions'
import _ from 'lodash'
import useUploadFile from '../../common/useUploadFile'

import {
  PapperIcon,
  FeedBackOptions,
  File,
  VerticalContainer,
  ButtonsContainer,
  SendButton,
  ChatContainer,
  Label,
} from './styles'

import { LetterIcon, ApproveIcon, ReviewIcon, ReviseIcon } from '../Icons'
import { Spinner } from '../common'
import Notification from '../Notification'

const [RequestReview, RequestChanges, Approve, Comment] = [
  'in-review',
  'requestChanges',
  'approve',
  'comment',
]

export default ({
  channelId,
  newComment,
  refetchQueries,
  showChatOptions,
  reviewStatus,
  users,
  hideFiles,
  disableOptions,
  ...props
}) => {
  const [commentInput, setCommentInput] = useState('')
  const [checkedOption, setCheckedOption] = useState(Comment)
  const [, setmentionData] = useState()

  const {
    dispatch,
    getInputProps,
    getRootProps,
    fileList: [fileVersion],
  } = useUploadFile({
    validationFn: files => {
      return files
    },
  })

  const [newMessage, { loading, error }] = useMutation(newComment)

  const scrollToBottom = () => {
    const main = document.getElementById('messages')

    if (!main) {
      return
    }

    const { scrollHeight, clientHeight } = main
    main.scrollTop = scrollHeight - clientHeight
  }

  // function to handle mentions in the text area of chat
  const handleChange = (event, newValue, newPlainTextValue, mentions) => {
    setCommentInput(newValue)
    setmentionData({ newValue, newPlainTextValue, mentions })
  }

  const uniqueUsers = _.uniqBy(users.usersList, 'id')
  const uniqueRoles = _.uniqBy(users.rolesList, 'name')

  const OPTIONS = {
    '@': [...uniqueUsers, ...uniqueRoles],
  }

  // use ref for last element in the chat to make it scrollable to the end
  const [inputRef, setInputRef] = React.useState(null)
  const [emptyComment, setEmptyComment] = React.useState()

  const sendMessage = () => {
    if (
      (checkedOption === RequestChanges || checkedOption === Comment) &&
      commentInput === '' &&
      !fileVersion
    ) {
      setEmptyComment('Please write a comment')
      return
    }

    setCommentInput('')
    setmentionData({ newValue: null, newPlainTextValue: null, mentions: null })
    setCheckedOption(Comment)

    //   remove file
    fileVersion && fileVersion.name
      ? dispatch({
          payload: {
            name: fileVersion.name,
          },
          type: 'remove',
        })
      : null

    newMessage({
      refetchQueries:
        refetchQueries &&
        refetchQueries.map(queryName => getOperationName(queryName)),
      variables: {
        channelId: channelId,
        content: commentInput,
        files: fileVersion && [
          {
            data: fileVersion,
            fileSize: fileVersion.size,
          },
        ],
        type: checkedOption,
      },
    })

    inputRef && inputRef.focus()
  }

  React.useEffect(() => {
    inputRef ? inputRef.focus() : null
  }, [inputRef])

  React.useEffect(() => {
    commentInput ? setEmptyComment(null) : null
  }, [commentInput])

  React.useEffect(() => {
    if (checkedOption === RequestReview) {
      if (
        users.usersList.filter(
          x => x.role === 'previewer' || x.role === 'previewer',
        )?.length === 0
      ) {
        setCheckedOption(Comment)

        Notification({
          title: "Can't request review",
          message: 'Assign Previewers before requesting a review',
          type: 'danger',
        })
      }
    }
  }, [checkedOption])

  React.useEffect(() => {
    scrollToBottom()
  })

  const showReviewRequest =
    users.currentUser.rolesList.findIndex(
      item =>
        item.role === 'editor' ||
        item.role === 'admin' ||
        item.role === 'author',
    ) > -1 && reviewStatus.status !== 'in-review'

  const currentUserResponse = (reviewStatus.reviewsResponse &&
    reviewStatus.reviewsResponse.find(
      item => item.userId === users.currentUser.id,
    )) || { decision: null }

  const hasNotRequestedChanges = currentUserResponse?.decision === null

  const hasNotApproved =
    currentUserResponse?.decision === null ||
    currentUserResponse?.decision === 'requestChanges'

  const showRevise =
    reviewStatus.status === 'in-review' &&
    !showReviewRequest &&
    users.currentUser.rolesList.findIndex(item => item.role === 'previewer') >
      -1 &&
    hasNotRequestedChanges

  const showApprove =
    reviewStatus.status === 'in-review' &&
    !showReviewRequest &&
    users.currentUser.rolesList.findIndex(item => item.role === 'previewer') >
      -1 &&
    hasNotApproved

  showChatOptions =
    showChatOptions && (showReviewRequest || showRevise || showApprove)

  return (
    <>
      {loading ? <Spinner size="small" /> : ''}

      {error ? 'An error happended during sending your message' : ''}

      {emptyComment ? <ErrorText>{emptyComment}</ErrorText> : ''}

      <ChatContainer>
        {showChatOptions ? (
          <FeedBackOptions>
            {showReviewRequest && (
              <Label disabled={disableOptions}>
                <Radio
                  checked={checkedOption === RequestReview}
                  disabled={disableOptions}
                  name="action"
                  onChange={event => setCheckedOption(RequestReview)}
                />
                <ReviewIcon /> Request Review
              </Label>
            )}

            {showRevise && (
              <Label disabled={disableOptions}>
                <Radio
                  checked={checkedOption === RequestChanges}
                  disabled={disableOptions}
                  name="action"
                  onChange={event => setCheckedOption(RequestChanges)}
                />
                <ReviseIcon />
                Revise
              </Label>
            )}

            {showApprove && (
              <Label disabled={disableOptions}>
                <Radio
                  checked={checkedOption === Approve}
                  disabled={disableOptions}
                  name="action"
                  onChange={event => setCheckedOption(Approve)}
                />
                <ApproveIcon />
                Approve
              </Label>
            )}

            <Label>
              <Radio
                checked={checkedOption === Comment}
                name="action"
                onChange={event => setCheckedOption(Comment)}
              />
              Comment
            </Label>
          </FeedBackOptions>
        ) : null}

        <VerticalContainer fullWidth={!showChatOptions}>
          <span />

          <MentionsInput
            className="mentions"
            inputRef={node => {
              if (props.onRef) props.onRef(node)
              setInputRef(node)
            }}
            onChange={handleChange}
            placeholder="Type comment here, @mention to notify users"
            value={commentInput}
          >
            <Mention
              allowSuggestionsAboveCursor
              appendSpaceOnAdd
              className="mentions--multiLine mentions__control"
              data={OPTIONS['@']}
              displayTransform={(id, display) => `@${display}`}
              prefix="@"
              style={{
                background: 'rgb(208, 229, 242)',
              }}
              trigger="@"
            />

            {/* <Mention
            allowSuggestionsAboveCursor
            appendSpaceOnAdd
            data={OPTIONS['#']}
            displayTransform={(id, display) => `#${display}`}
            markup="@[#[__display__]__](id)"
            prefix="#"
            style={{
              background: 'rgb(242, 213, 208) ',
            }}
            trigger="#"
          /> */}
          </MentionsInput>

          <ButtonsContainer hideFiles={hideFiles}>
            <span
              disabled={!!fileVersion}
              {...getRootProps({
                className: 'dropzone',
                accept:
                  '.doc,.docx,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                multiple: false,
              })}
            >
              {' '}
              <input {...getInputProps({ multiple: false })} type="file" />
              {!hideFiles ? (
                <PapperIcon
                  background="#eee"
                  color="#686868"
                  dataTestId="file-feedback"
                  disabled={!!fileVersion}
                  size="3"
                >
                  paperclip
                </PapperIcon>
              ) : (
                <span> </span>
              )}
            </span>

            <File>
              {fileVersion?.name && (
                <div>
                  {fileVersion.name}

                  <Icon
                    color="red"
                    onClick={() => {
                      dispatch({
                        payload: {
                          name: fileVersion.name,
                        },
                        type: 'remove',
                      })
                    }}
                  >
                    x
                  </Icon>
                </div>
              )}
            </File>

            <SendButton
              dataTestId="send-feedback"
              onClick={() => sendMessage()}
              status="primary"
            >
              Send
            </SendButton>
          </ButtonsContainer>
        </VerticalContainer>
      </ChatContainer>
    </>
  )
}
