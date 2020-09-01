/* eslint-disable no-debugger */
/* eslint-disable prettier/prettier */
/* eslint-disable react/no-unescaped-entities */
/* eslint-disable no-empty */
/* eslint-disable no-param-reassign */
/* eslint-disable react/prop-types */
import React, { useState, useEffect } from 'react'
import { useMutation, useQuery } from '@apollo/react-hooks'
import styled from 'styled-components'
import Modal from 'react-modal'
import { IconButton as uiIconButton, Icon, Radio } from '@pubsweet/ui'
import { MentionsInput, Mention } from 'react-mentions'
import { th } from '@pubsweet/ui-toolkit'
import moment from 'moment'
import { Modal as CreateModal, ModalBody, Button } from '../../../components'
import query from '../graphql'
// import ConstantsContext from '../../../../../client/app/constantsContext'
import useUploadFile from './../../../common/useUploadFile'

Modal.setAppElement('#root')

// #region styled-components
const Root = styled.div`
  font-family: ${th('fontInterface')};
`
const PapperIcon = styled(Icon)`
  margin: 8px;
  background: #eee;
  color: #686868;
`

const IconButton = styled(uiIconButton)`
  svg {
    max-width: 20px;
  }
`

const StyledModal = styled(Modal)`
  > div {
    width: 100%;
    height: 100%;
  }
  border: 1px solid #eee;
  position: fixed;
  top: 178px;
  right: 0 !important;
  bottom: 50px !important;
  min-width: 30%;
`

const FeedBack = styled.div`
  display: flex;
  flex-direction: column;
  margin-bottom: ${th('gridUnit')};
  color: #686868;
  font-family: ${th('fontInterface')};
  font-size: ${th('fontSizeBase')};
  line-height: 24px;
`
const Container = styled.div`
  display: flex;
  justify-content: space-between;
  width: 100%;
`

const Author = styled.div`
  font-weight: 500;
  width: 50%;
`
const Date = styled.div`
  width: 50%;
  display: flex;
  justify-content: flex-end;
`

const Type = styled.div`
  width: 100%;
  color: ${props => props.color};
`
const File = styled.div`
  width: 100%;
  text-decoration: underline;
`
const Action = styled.div`
  width: 100%;
  text-align: center;
  border-bottom: 1px solid #686868;
  line-height: 0.1em;
  margin: 10px 0 20px;
  span {
    background: #fff !important;
    padding: 0 10px;
    color: #686868;
  }
`
const VerticalContainer = styled.div`
  display: flex;
  flex-direction: column;
  width: ${props => (props.fullWidth ? '93%' : '67%')};
  min-height: 200px;
  justify-content: space-between;
  position: relative;

  .mentions--multiLine .mentions__control {
    font-size: 14pt;
  }
  .mentions--multiLine .mentions__highlighter {
    border: 1px solid transparent;
    padding: 9px;
    padding-bottom: 30px !important;
    outline: 0;
    height: 160px !important;
    max-height: 160px !important;
    max-width: 500px;
    overflow: auto !important;
    text-rendering: geometricPrecision;
    line-height: 24px;
  }
  textarea {
    height: 160px;
    max-height: 160px !important;
    max-width: 500px;
    overflow: auto !important;
    padding-bottom: 30px !important;
  }
  .mentions--multiLine .mentions__input {
    border: 1px solid silver;
    padding: 9px;
    outline: 0;
    text-rendering: geometricPrecision;
    height: 160px !important;
    max-height: 160px !important;
    max-width: 500px;
    overflow: auto !important;
    line-height: 24px;
  }

  .mentions__suggestions__list {
    background-color: white;
    border: 1px solid rgba(0, 0, 0, 0.15);
    font-size: 10pt;
  }

  .mentions__suggestions__item {
    padding: 5px 15px;
    border-bottom: 1px solid rgba(0, 0, 0, 0.15);
  }

  .mentions__suggestions__item--focused {
    background-color: #cee4e5;
  }

  .mentions__mention {
    position: relative;
    z-index: 1;
    color: blue;
    text-shadow: 1px 1px 1px white, 1px -1px 1px white, -1px 1px 1px white,
      -1px -1px 1px white;
    text-decoration: underline;
    pointer-events: none;
  }
`

const ButtonsContainer = styled.div`
  bottom: 10px;
  width: 100%;
  display: flex;
  position: absolute;
  right: 4;
  bottom: ${props => (props.hasFileUploaded ? '40px' : ' 25px')};
  width: 100%;
  justify-content: space-between;
  align-content: flex-end;
`
const SendButton = styled(Button)`
  height: 36px;
  padding: 0 8px;
  margin-right: 10px;
`
// #endregion

const [colorRequestReview, colorRequestChanges, colorApprove, colorComment] = [
  '#3685e2',
  '#d75d04',
  '#0f860f',
  '#686868',
]

const formatComment = comment => {
  const type = 'user'

  if (comment && comment !== '') {
    const regex = /@\[.+?\]\(.+?\)/gm
    const displayRegex = /@\[.+?\]/g
    const idRegex = /\(.+?\)/g
    const matches = comment.match(regex)
    const arr = []

    matches &&
      matches.forEach(m => {
        const id = m
          .match(idRegex)[0]
          .replace('(', '')
          .replace(')', '')
        let display = m
          .match(displayRegex)[0]
          .replace('@[', '')
          .replace(']', '')

        if (display.charAt(0) == '#') {
          display.replace('[', '')
        } else {
          display = `@${display}`
        }
        arr.push({ id, display })
      })
    const newComment = comment.split(regex)
    let output = ''
    for (let i = 0; i < newComment.length; i++) {
      const c = newComment[i]

      if (i === newComment.length - 1) output += c
      else {
        const { display, id } = arr[i]

        const correctDisplay = display.replace('[', '')
        let color = 'rgb(208, 229, 242)'
        display.charAt(0) === '#' ? (color = 'rgb(242, 213, 208)') : null
        output += `${c}<span userId="${id}" style="background: ${color}; color: #686868">${correctDisplay}</span>`
      }
    }
    return output.replace(/\n\r?/g, '<br />')
  }
}

const FeedBackItem = item => {
  const { type, author, role, comment, file, date } = item

  const formatedDate = moment(date).format('DD-MM-YYYY | HH:mm')
  const formatedComment = formatComment(comment)
  const fileComp = file ? (
    <Container>
      <Icon color={colorComment} size="2">
        paperclip
      </Icon>
      <File> {file && file.name}</File>
    </Container>
  ) : null
  switch (type) {
    case 'comment':
      return (
        <FeedBack>
          <Container>
            <Author>
              {author} ({role})
            </Author>
            <Date>{formatedDate}</Date>
          </Container>
          <div
            dangerouslySetInnerHTML={{
              __html: formatedComment,
            }}
          />
          {fileComp}
        </FeedBack>
      )
      break
    case 'requestChanges':
      return (
        <FeedBack>
          <Container>
            <Author>
              {author} ({role})
            </Author>
            <Date>{formatedDate}</Date>
          </Container>

          <Type color={colorRequestChanges}>Changes Requested</Type>
          <div
            dangerouslySetInnerHTML={{
              __html: formatedComment,
            }}
          />
          {fileComp}
        </FeedBack>
      )
      break
    case 'requestReview':
      return (
        <FeedBack>
          <Container>
            <Author>
              {author} ({role})
            </Author>
            <Date>{formatedDate}</Date>
          </Container>

          <Type color={colorRequestReview}>Review Requested</Type>
          <div
            dangerouslySetInnerHTML={{
              __html: formatedComment,
            }}
          />
          {fileComp}
        </FeedBack>
      )
      break
    case 'approve':
      return (
        <FeedBack>
          <Container>
            <Author>
              {author} ({role})
            </Author>
            <Date>{formatedDate}</Date>
          </Container>
          <Type color={colorApprove}>Approved</Type>
        </FeedBack>
      )
      break
    case 'previewDate':
      return (
        <FeedBack>
          <Action>
            <span>
              {comment} Preview generated {formatedDate}
            </span>
          </Action>
        </FeedBack>
      )
    case 'readyToPublish':
      return (
        <Action>
          <span>Ready to publish {formatedDate}</span>
        </Action>
      )
      break
    case 'published':
      return (
        <Action>
          <span>Published {formatedDate}</span>
        </Action>
      )
    default:
      return (
        <FeedBack>
          <Container>
            <Author>
              {author}({role})
            </Author>
            <Date>{formatedDate}</Date>
          </Container>
          <div
            dangerouslySetInnerHTML={{
              __html: formatedComment,
            }}
          />
          {fileComp}
        </FeedBack>
      )
  }
}

export default ({ book, bookComponents, setBookComponentStatus, ...props }) => {
  const [RequestReview, RequestChanges, Approve, Comment] = [
    'requestReview',
    'requestChanges',
    'approve',
    'comment',
  ]
  const [modalIsOpen, setIsOpen] = useState(false)
  const [commentInput, setCommentInput] = useState('')

  const [checkedOption, setCheckedOption] = useState(Comment)
  const [, setmentionData] = useState()

  const {
    dispatch,
    getInputProps,
    getRootProps,
    fileList: [fileVersion],
  } = useUploadFile()

  const { data } = useQuery(query.FEEDBACK_PANEL_MESSAGES, {
    variables: {
      channelId: 'c298e1ea-44e4-4f25-b835-68e6ced7004c',
    },
  })

  console.log(data)

  const [newMessage] = useMutation(query.NEW_MESSAGE)

  // function to handle mentions in the text area of chat
  const handleChange = (event, newValue, newPlainTextValue, mentions) => {
    setCommentInput(newValue)
    setmentionData({ newValue, newPlainTextValue, mentions })
  }

  const OPTIONS = {
    '@': [
      { id: 1, display: 'danjela' },
      { id: 2, display: 'edi' },
      { id: 3, display: 'gerta' },
    ],
    '#': [
      { id: 3, display: 'Authors' },
      { id: 1, display: 'Editors' },
      { id: 2, display: 'Previewrs' },
    ],
  }

  const feedBackItemsStatic = [
    {
      type: 'requestChanges',
      author: 'danjela',
      role: 'Author',
      comment: '@gerta can you fix spelling errors please',
      file: null,
      date: moment().format(),
    },
    {
      type: 'comment',
      author: 'gerta',
      role: 'Author',
      comment: '@danjela okay fixed',
      file: 'file-fixex.docx',
      date: moment().format(),
    },
    {
      type: 'requestReview',
      author: 'danjela',
      role: 'Author',
      comment: '@gerta @edi @testUser',
      file: null,
      date: moment().format(),
    },
    {
      type: 'previewDate',
      author: 'danjela',
      role: 'Author',
      comment: null,
      file: null,
      date: moment().format(),
    },

    {
      type: 'approve',
      author: 'gerta',
      role: 'Previewer',
      comment: null,
      file: null,
      date: moment().format(),
    },
    {
      type: 'approve',
      author: 'edi',
      role: 'Previewer',
      comment: null,
      file: null,
      date: moment().format(),
    },
    {
      type: 'readyToPublish',
      author: 'danjela',
      role: 'Author',
      comment: null,
      file: null,
      date: moment().format(),
    },
    {
      type: 'published',
      author: 'danjela',
      role: 'Author',
      comment: null,
      file: null,
      date: moment().format(),
    },
    {
      type: 'requestChanges',
      author: 'danjela',
      role: 'Author',
      comment: '@gerta can you fix spelling errors please',
      file: null,
      date: moment().format(),
    },
    {
      type: 'comment',
      author: 'gerta',
      role: 'Author',
      comment: '@danjela okay fixed',
      file: 'file-fixex.docx',
      date: moment().format(),
    },
    {
      type: 'requestReview',
      author: 'danjela',
      role: 'Author',
      comment: '@gerta @edi @testUser',
      file: null,
      date: moment().format(),
    },
    {
      type: 'previewDate',
      author: 'danjela',
      role: 'Author',
      comment: null,
      file: null,
      date: moment().format(),
    },

    {
      type: 'approve',
      author: 'gerta',
      role: 'Previewer',
      comment: null,
      file: null,
      date: moment().format(),
    },
    {
      type: 'approve',
      author: 'edi',
      role: 'Previewer',
      comment: null,
      file: null,
      date: moment().format(),
    },
    {
      type: 'readyToPublish',
      author: 'danjela',
      role: 'Author',
      comment: null,
      file: null,
      date: moment().format(),
    },
    {
      type: 'published',
      author: 'danjela',
      role: 'Author',
      comment: null,
      file: null,
      date: moment().format(),
    },
  ]
  const [feedBack, setFeedBack] = useState([...feedBackItemsStatic])

  const sendMessage = () => {
    const obj = {
      type: checkedOption,
      author: 'danjela', // todo: get this from session
      role: 'Author',
      comment: commentInput,
      file: fileVersion || null,
      date: moment().format(),
    }
    feedBack.push(obj)
    setFeedBack([...feedBack])
    setCommentInput('')
    setmentionData({ newValue: null, newPlainTextValue: null, mentions: null })
    setCheckedOption(Comment)
    // todo: remove file
    // todo: send message in backend
    newMessage({
      variables: {
        channelId: 'c298e1ea-44e4-4f25-b835-68e6ced7004c',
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
  }

  // use ref for last element in the chat to make it scrollable to the end
  const fieldRef = React.createRef()

  useEffect(() => {
    console.log(fieldRef)
  }, [])

  return (
    <Root>
      <IconButton
        background="transparent"
        color="#0B65CB"
        dataTestId="show-feedback"
        icon={modalIsOpen ? 'arrow-down' : 'arrow-up'}
        iconPosition="end"
        onClick={e => {
          setIsOpen(!modalIsOpen)
        }}
        outline
        primary
        size="small"
      >
        {modalIsOpen ? 'Hide feedback' : 'Show feedback'}
      </IconButton>
      <StyledModal
        isOpen={modalIsOpen}
        style={{
          overlay: { position: 'static' },
        }}
        // ref={messagesContainer}
      >
        <CreateModal width="90%">
          <ModalBody>
            {feedBack.map(item => FeedBackItem(item))}
            <Container>
              {book?.settings?.requireApprovalPreview ? (
                <FeedBack>
                  <Radio
                    checked={checkedOption === RequestReview}
                    color={colorRequestReview}
                    label="Request Review"
                    name="action"
                    onChange={event => setCheckedOption(RequestReview)}
                  />
                  <Radio
                    checked={checkedOption === RequestChanges}
                    color={colorRequestChanges}
                    label="Request Changes"
                    name="action"
                    onChange={event => setCheckedOption(RequestChanges)}
                  />
                  <Radio
                    checked={checkedOption === Approve}
                    color={colorApprove}
                    label="Approve"
                    name="action"
                    onChange={event => setCheckedOption(Approve)}
                  />
                  <Radio
                    checked={checkedOption === Comment}
                    color={colorComment}
                    label="Comment"
                    name="action"
                    onChange={event => setCheckedOption(Comment)}
                  />
                </FeedBack>
              ) : null}
              <VerticalContainer
                fullWidth={!book.settings?.requireApprovalPreview}
              >
                <span ref={fieldRef} />
                <MentionsInput
                  className="mentions"
                  onChange={handleChange}
                  placeholder="Type comment here, mention users using @ or roles using # "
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
                  <Mention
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
                  />
                </MentionsInput>
                <ButtonsContainer hasFileUploaded={fileVersion}>
                  <span
                    {...getRootProps({
                      className: 'dropzone',
                      accept:
                        '.doc,.docx,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                      multiple: false,
                    })}
                  >
                    <input {...getInputProps({ multiple: false })} />
                    <PapperIcon
                      background="#eee"
                      color="#686868"
                      dataTestId="file-feedback"
                      size="3"
                    >
                      paperclip
                    </PapperIcon>
                  </span>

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
                </ButtonsContainer>{' '}
                <File>
                  {fileVersion?.name && (
                    <>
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
                    </>
                  )}
                </File>
              </VerticalContainer>
            </Container>
          </ModalBody>
        </CreateModal>
      </StyledModal>
    </Root>
  )
}
