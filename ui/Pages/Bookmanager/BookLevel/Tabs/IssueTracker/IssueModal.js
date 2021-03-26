import React, { useRef, useMemo } from 'react'
import styled from 'styled-components'
import PropTypes from 'prop-types'
import { ErrorText } from '@pubsweet/ui'
import { th, darken } from '@pubsweet/ui-toolkit'

import {
  Button,
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
  Comment,
  Editor,
} from '../../../../../components'
import { FormIssue } from './Form'

const IssueTitle = styled.span`
  color: ${darken('colorpPrimary', 0.5)};
  font-family: ${th('fontInterface')};
`

const Root = styled.div`
  font-family: ${th('fontInterface')};
`

const CommentsBlock = styled.div`
  display: ${props => (props.canComment ? 'block' : 'none')};
`

const Label = styled.p`
  font-family: ${th('fontInterface')};
  font-size: 12pt;
  font-weight: 600;
  margin-top: 0;
`

const AlignStart = styled.div`
  flex-basis: 100%;
  padding: calc(${th('gridUnit')} / 2) 0;
`

const AlignEnd = styled.div`
  align-self: flex-end;
  padding: calc(${th('gridUnit')} / 2) 0;
`

const Inline = styled.div`
  display: flex;
  flex-direction: row;
`

const StyledFooter = ({ children }) => {
  return <ModalFooter borderTop="2px solid #205493">{children}</ModalFooter>
}

const IssueComments = ({ comments }) => {
  return comments.map((item, index) => {
    return (
      <Comment
        date={item.date}
        key={`${index + 1}_comment`}
        name={item.name}
        role={item.role}
        username={item.username}
      >
        {item.content}
      </Comment>
    )
  })
}

const IssueModal = ({ issue, modalIsOpen, setIsOpen }) => {
  const modalRef = useRef(null)

  const comments = [
    {
      name: 'Donald Merizaj',
      username: 'dmerizaj',
      date: ' 2 weeks ago',
      role: 'PDF2XML vendor ',
      content: 'This is a test comment',
    },
    {
      name: 'Dione Mentis',
      username: 'dione',
      date: ' 1 week ago',
      role: 'SYS admin',
      content: 'This is a test comment',
    },
  ]

  const WaxComment = useMemo(() => <Editor value="" />, [])

  return (
    <Root>
      <Modal isOpen={modalIsOpen}>
        <ModalHeader hideModal={() => setIsOpen(false)}>
          <IssueTitle>{issue ? issue.title : ' My issue title '}</IssueTitle>
          <ErrorText>
            Attention: This form is not functional yet, you can only see the UI
          </ErrorText>
        </ModalHeader>
        <ModalBody height="60vh">
          <FormIssue formikFormRef={modalRef} />
          <CommentsBlock canComment={issue[0]?.id}>
            <br />
            <Label>Comments</Label>
            <IssueComments comments={comments} />
            {WaxComment}
            <Inline>
              <AlignStart>
                {/* <ErrorMessage component={ErrorText} /> */}
              </AlignStart>
              <AlignEnd>
                <Button
                  icon="paperclip"
                  onClick={() => {
                    // TODO: attach file here
                  }}
                  outline
                />
              </AlignEnd>
            </Inline>
            <Button
              onClick={() => {
                // TODO: save comment
              }}
              status="primary"
            >
              Comment
            </Button>
          </CommentsBlock>
        </ModalBody>
        <StyledFooter>
          <Button
            data-test-id="save-issue"
            onClick={async () => {
              const formData = await modalRef.current.triggerSave()

              if (formData) {
                setIsOpen(false)
              }
            }}
            outlined
            status="primary"
          >
            Open Issue
          </Button>

          <Button
            data-test-id="cancel-issue"
            onClick={() => setIsOpen(false)}
            outlined
            status="primary"
          >
            Cancel
          </Button>
        </StyledFooter>
      </Modal>
    </Root>
  )
}

IssueModal.propTypes = {
  issue: PropTypes.node,
  modalIsOpen: PropTypes.bool,
  setIsOpen: PropTypes.func,
}

IssueModal.defaultProps = {
  issue: null,
  modalIsOpen: false,
  setIsOpen: null,
}

export default IssueModal
