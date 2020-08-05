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
import { MentionsInput as uiMentionsInput, Mention } from 'react-mentions'

Modal.setAppElement('#root')
Modal.defaultStyles.overlay.backgroundColor = 'rgba(0,0,0,0.8)'

const Root = styled.div`
  font-family: ${th('fontInterface')};
`
const PapperIcon = styled(Icon)`
  margin-top: 10px;
  margin-right: 10px;
`

const MentionsInput = styled(uiMentionsInput)`
  /* width: 65%; */
  /* max-width: 400px; */
  float: right;
  /* padding-bottom: 20px; */
  line-height: 16px;
  height: 160px;
  min-width: 100%;
  textarea {
    padding: 8px;
    padding-bottom: 50px;
    border-radius: 8px;
    height: 160px;
    overflow-y: auto;
  }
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
  width: 67%;
  min-height: 200px;
  justify-content: space-between;
  position: relative;
`

const ButtonsContainer = styled.div`
  bottom: 10px;
  width: 100%;
  display: flex;
  position: absolute;
  right: 4;
  bottom: 45px;
  width: 100%;
  justify-content: space-between;
  align-content: flex-end;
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
                    'Type comment here,    mention users using @ or roles using # '
                  }
                >
                  <Mention
                    trigger="@"
                    data={OPTIONS['@']}
                    prefix="@"
                    displayTransform={(id, display) => `@${display}`}
                    markup="@@@____id__^^^____display__@@@^^^"
                    style={{
                      background: '#daf4fa',
                    }}
                    appendSpaceOnAdd
                    allowSuggestionsAboveCursor
                  />
                  <Mention
                    trigger="#"
                    data={OPTIONS['#']}
                    prefix="#"
                    style={{
                      background: '#e1bba0',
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
                  <Button
                    dataTestId="send-feedback"
                    primary
                    background="#eee"
                    color="#686868"
                  >
                    Send
                  </Button>
                </ButtonsContainer>
              </VerticalContainer>
            </Container>
          </ModalBody>
        </CreateModal>
      </StyledModal>
    </Root>
  )
}
