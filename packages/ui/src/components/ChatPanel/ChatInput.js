/* eslint-disable object-shorthand */
/* eslint-disable no-unused-vars */
/* eslint-disable sort-keys */
/* eslint-disable react/prop-types */
/* eslint-disable no-unused-expressions */
import React, { useState } from 'react'
import { useMutation } from '@apollo/react-hooks'
import { getOperationName } from 'apollo-utilities'
import { Icon, Radio, ErrorText } from '@pubsweet/ui'
import { MentionsInput, Mention } from 'react-mentions'
import moment from 'moment'
import _ from 'lodash'
import useUploadFile from './../../common/useUploadFile'
import {
  PapperIcon,
  FeedBackOptions,
  File,
  VerticalContainer,
  ButtonsContainer,
  SendButton,
  ChatContainer,
  Label,
} from './'
import { Spinner } from '../'

const [colorRequestReview, colorRequestChanges, colorApprove, colorComment] = [
  '#3685e2',
  '#d75d04',
  '#0f860f',
  '#686868',
]

const [RequestReview, RequestChanges, Approve, Comment] = [
  'requestReview',
  'requestChanges',
  'approve',
  'comment',
]

export default ({
  channelId,
  newComment,
  refetchQueries,
  showChatOptions,
  users,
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
  } = useUploadFile()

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

  const OPTIONS = {
    '@': [...users.usersList, ...users.rolesList],
  }

  // use ref for last element in the chat to make it scrollable to the end
  const [inputRef, setInputRef] = React.useState(null)
  const [emptyComment, setEmptyComment] = React.useState()

  const sendMessage = () => {
    if (checkedOption !== Approve && commentInput === '' && !fileVersion) {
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
      refetchQueries: refetchQueries.map(queryName =>
        getOperationName(queryName),
      ),
      variables: {
        channelId: channelId,
        content: commentInput,
        files: fileVersion && [
          Object.assign({
            data: fileVersion,
            fileSize: fileVersion.size,
          }),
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
    scrollToBottom()
  })

  return (
    <>
      {loading ? <Spinner size="small" /> : ''}
      {error ? 'An error happended during sending your message' : ''}
      {emptyComment ? <ErrorText>{emptyComment}</ErrorText> : ''}
      <ChatContainer>
        {showChatOptions ? (
          <FeedBackOptions>
            <Label color={colorRequestReview}>
              <Radio
                checked={checkedOption === RequestReview}
                color={colorRequestReview}
                name="action"
                onChange={event => setCheckedOption(RequestReview)}
              />
              Request Review
            </Label>
            <Label color={colorRequestChanges}>
              <Radio
                checked={checkedOption === RequestChanges}
                color={colorRequestChanges}
                name="action"
                onChange={event => setCheckedOption(RequestChanges)}
              />
              Request Changes
            </Label>
            <Label color={colorApprove}>
              <Radio
                checked={checkedOption === Approve}
                color={colorApprove}
                name="action"
                onChange={event => setCheckedOption(Approve)}
              />
              Approve
            </Label>
            <Label color={colorComment}>
              <Radio
                checked={checkedOption === Comment}
                color={colorComment}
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
          <ButtonsContainer>
            <span
              disabled={!!fileVersion}
              {...getRootProps({
                className: 'dropzone',
                accept:
                  '.doc,.docx,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                multiple: false,
              })}
            >
              <input {...getInputProps({ multiple: false })} type="file" />
              <PapperIcon
                background="#eee"
                color="#686868"
                dataTestId="file-feedback"
                disabled={!!fileVersion}
                size="3"
              >
                paperclip
              </PapperIcon>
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
              background="#eee"
              color="#686868"
              dataTestId="send-feedback"
              onClick={() => sendMessage()}
              primary
              size="small"
            >
              Send
            </SendButton>
          </ButtonsContainer>
        </VerticalContainer>
      </ChatContainer>
    </>
  )
}
