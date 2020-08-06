/* eslint-disable no-debugger */
/* eslint-disable prettier/prettier */
/* eslint-disable react/no-unescaped-entities */
/* eslint-disable no-empty */
/* eslint-disable no-param-reassign */
/* eslint-disable react/prop-types */
import React, { useState, useContext, useEffect, useRef } from 'react'
// import { useMutation } from '@apollo/react-hooks'
import styled from 'styled-components'
import Modal from 'react-modal'
import { IconButton as uiIconButton, Icon, Radio, TextArea } from '@pubsweet/ui'
import { th } from '@pubsweet/ui-toolkit'
import { Modal as CreateModal, ModalBody, Button } from '../../../components'
// import query from '../graphql'
// import ConstantsContext from '../../../../../client/app/constantsContext'
import { MentionsInput, Mention } from 'react-mentions'

Modal.setAppElement('#root')
Modal.defaultStyles.overlay.backgroundColor = 'rgba(0,0,0,0.8)'

const Root = styled.div`
  font-family: ${th('fontInterface')};
`
const PapperIcon = styled(Icon)`
  margin: 8px;
  background: #eee;
  color: #686868;
`

// const MentionsInput = styled(uiMentionsInput)`
//   float: right;
//   padding-top: 8px;
//   padding-left: 8px;
//   line-height: 16px;
//   height: 160px;
//   max-width: 500px;
//   width: 100%;

//   .mentions {
//     text-rendering: geometricPrecision !important;
//   }

//   textarea {
//     padding: 8px;
//     padding-bottom: 50px;
//     border-radius: 8px;
//     height: 160px;
//     line-height: 16px;
//     overflow: auto !important;
//     max-width: 500px;
//   }
// `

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
  width: 67%;
  min-height: 200px;
  justify-content: space-between;
  position: relative;

  .mentions {
    margin: 1em 0;
  }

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
  bottom: 30px;
  width: 100%;
  justify-content: space-between;
  align-content: flex-end;
`
const SendButton = styled(Button)`
  height: 36px;
  padding: 0 8px;
  margin-right: 10px;
`
const [colorRequestReview, colorRequestChanges, colorApprove, colorComment] = [
  '#3685e2',
  '#d75d04',
  '#0f860f',
  '#686868',
]

const FeedBackItem = item => {
  const { type, author, role, comment, file, date } = item
  const fileComp = file ? (
    <Container>
      <Icon size="2" color={colorComment}>
        paperclip
      </Icon>
      <File> {file}</File>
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
            <Date>{date}</Date>
          </Container>

          <div>{comment}</div>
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
            <Date>{date}</Date>
          </Container>

          <Type color={colorRequestChanges}>Changes Requested</Type>
          <div>{comment}</div>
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
            <Date>{date}</Date>
          </Container>

          <Type color={colorRequestReview}>Review Requested</Type>
          <div>{comment}</div>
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
            <Date>{date}</Date>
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
              {comment} Preview generated {date}
            </span>
          </Action>
        </FeedBack>
      )
    case 'readyToPublish':
      return (
        <Action>
          <span>Ready to publish {date}</span>
        </Action>
      )
      break
    case 'published':
      return (
        <Action>
          <span>Published {date}</span>
        </Action>
      )
    default:
      return (
        <FeedBack>
          <Container>
            <Author>
              {author}({role})
            </Author>
            <Date>{date}</Date>
          </Container>

          <div>{comment}</div>
          {fileComp}
        </FeedBack>
      )
  }
}

export default ({ book, bookComponents, setBookComponentStatus, ...props }) => {
  const [modalIsOpen, setIsOpen] = useState(false)
  const [commentInput, setCommentInput] = useState('')
  const [RequestReview, RequestChanges, Approve, Comment] = [
    'RequestReview',
    'RequestChanges',
    'Approve',
    'Comment',
  ]
  const [checkedOption, setCheckedOption] = useState(Comment)
  const [mentionData, setmentionData] = useState()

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

  const feedBack = [
    {
      type: 'requestChanges',
      author: 'danjela',
      role: 'Author',
      comment: '@gerta can you fix spelling errors please',
      file: null,
      date: '02-02-2020 | 14:12',
    },
    {
      type: 'comment',
      author: 'gerta',
      role: 'Author',
      comment: '@danjela okay fixed',
      file: 'file-fixex.docx',
      date: '02-02-2020 | 18:10',
    },
    {
      type: 'requestReview',
      author: 'danjela',
      role: 'Author',
      comment: '@gerta @edi @testUser',
      file: null,
      date: '02-02-2020 | 14:12',
    },
    {
      type: 'previewDate',
      author: 'danjela',
      role: 'Author',
      comment: null,
      file: null,
      date: '02-02-2020 | 14:12',
    },

    {
      type: 'approve',
      author: 'gerta',
      role: 'Previewer',
      comment: null,
      file: null,
      date: '02-02-2020 | 14:12',
    },
    {
      type: 'approve',
      author: 'edi',
      role: 'Previewer',
      comment: null,
      file: null,
      date: '02-02-2020 | 14:12',
    },
    {
      type: 'readyToPublish',
      author: 'danjela',
      role: 'Author',
      comment: null,
      file: null,
      date: '03-02-2020 | 14:12',
    },
    {
      type: 'published',
      author: 'danjela',
      role: 'Author',
      comment: null,
      file: null,
      date: '04-02-2020 | 14:12',
    },
    {
      type: 'requestChanges',
      author: 'danjela',
      role: 'Author',
      comment: '@gerta can you fix spelling errors please',
      file: null,
      date: '02-02-2020 | 14:12',
    },
    {
      type: 'comment',
      author: 'gerta',
      role: 'Author',
      comment: '@danjela okay fixed',
      file: 'file-fixex.docx',
      date: '02-02-2020 | 18:10',
    },
    {
      type: 'requestReview',
      author: 'danjela',
      role: 'Author',
      comment: '@gerta @edi @testUser',
      file: null,
      date: '02-02-2020 | 14:12',
    },
    {
      type: 'previewDate',
      author: 'danjela',
      role: 'Author',
      comment: null,
      file: null,
      date: '02-02-2020 | 14:12',
    },

    {
      type: 'approve',
      author: 'gerta',
      role: 'Previewer',
      comment: null,
      file: null,
      date: '02-02-2020 | 14:12',
    },
    {
      type: 'approve',
      author: 'edi',
      role: 'Previewer',
      comment: null,
      file: null,
      date: '02-02-2020 | 14:12',
    },
    {
      type: 'readyToPublish',
      author: 'danjela',
      role: 'Author',
      comment: null,
      file: null,
      date: '03-02-2020 | 14:12',
    },
    {
      type: 'published',
      author: 'danjela',
      role: 'Author',
      comment: null,
      file: null,
      date: '04-02-2020 | 14:12',
    },
  ]

  return (
    <Root>
      <IconButton
        dataTestId="show-feedback"
        onClick={e => {
          setIsOpen(!modalIsOpen)
        }}
        outline
        primary
        color="#0B65CB"
        background="transparent"
        size="small"
        icon={modalIsOpen ? 'arrow-down' : 'arrow-up'}
        iconPosition="end"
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
              <FeedBack>
                <Radio
                  name="action"
                  label="Request Review"
                  color={colorRequestReview}
                  checked={checkedOption === RequestReview}
                  onChange={event => {
                    console.log(event.target)
                    return setCheckedOption(RequestReview)
                  }}
                />
                <Radio
                  name="action"
                  label="Request Changes"
                  color={colorRequestChanges}
                  checked={checkedOption === RequestChanges}
                  onChange={event => {
                    console.log(event.target)
                    return setCheckedOption(RequestChanges)
                  }}
                />
                <Radio
                  name="action"
                  label="Approve"
                  color={colorApprove}
                  checked={checkedOption === Approve}
                  onChange={event => {
                    console.log(event.target)
                    return setCheckedOption(Approve)
                  }}
                />
                <Radio
                  name="action"
                  label="Comment"
                  color={colorComment}
                  checked={checkedOption === Comment}
                  onChange={event => {
                    console.log(event.target.value)
                    return setCheckedOption(Comment)
                  }}
                />
              </FeedBack>
              <VerticalContainer>
                <MentionsInput
                  className="mentions"
                  value={commentInput}
                  onChange={handleChange}
                  markup="@{{__type__||__id__||__display__}}"
                  placeholder={
                    'Type comment here, mention users using @ or roles using # '
                  }
                >
                  <Mention
                    className="mentions--multiLine mentions__control"
                    trigger="@"
                    data={OPTIONS['@']}
                    prefix="@"
                    displayTransform={(id, display) => `@${display}`}
                    markup="@@@____id__^^^____display__@@@^^^"
                    style={{
                      background: 'rgb(208, 229, 242)',
                    }}
                    appendSpaceOnAdd
                    allowSuggestionsAboveCursor
                  />
                  <Mention
                    trigger="#"
                    data={OPTIONS['#']}
                    prefix="#"
                    style={{
                      background: 'rgb(242, 213, 208) ',
                    }}
                    displayTransform={(id, display) => `#${display}`}
                    appendSpaceOnAdd
                    allowSuggestionsAboveCursor
                  />
                </MentionsInput>
                <ButtonsContainer>
                  <PapperIcon
                    dataTestId="file-feedback"
                    background="#eee"
                    color="#686868"
                    size="3"
                  >
                    paperclip
                  </PapperIcon>
                  <SendButton
                    dataTestId="send-feedback"
                    primary
                    background="#eee"
                    color="#686868"
                    size="small"
                  >
                    Send
                  </SendButton>
                </ButtonsContainer>
              </VerticalContainer>
            </Container>
          </ModalBody>
        </CreateModal>
      </StyledModal>
    </Root>
  )
}
