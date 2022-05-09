import React, { useRef, useMemo, useState, useContext } from 'react'
import styled from 'styled-components'
import PropTypes from 'prop-types'
import { th, darken } from '@pubsweet/ui-toolkit'
import { useMutation } from '@apollo/client'
import { getOperationName } from '@apollo/client/utilities'
import query from '../../graphql'
import IssueComments from './IssueComments'
import {
  Button,
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
  Editor,
  Notification,
  Icon,
} from '../../../../components'
import { FormIssue } from './Form'
import useUploadFile from '../../../../common/useUploadFile'
import { getPdfUserRoles, getAllUsers } from '../../../../common/utils'
import CurrentUserContext from '../../../../../app/userContext'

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
  align-self: flex-start;
  padding: calc(${th('gridUnit')} / 2) 0;
`

const Inline = styled.div`
  display: flex;
  flex-direction: row;
`

const FileWrapper = styled.div`
  display: flex;
`

const StyledFooter = ({ children }) => {
  return <ModalFooter>{children}</ModalFooter>
}

const IssueModal = ({
  bookComponentId,
  book,
  bookComponent,
  issue,
  modalIsOpen,
  setIsOpen,
}) => {
  const modalRef = useRef(null)

  const { currentUser } = useContext(CurrentUserContext)

  const usersList = getAllUsers(book, bookComponent) || []
  const rolesList = getPdfUserRoles(book, bookComponent) || []

  const userObj = { currentUser, usersList, rolesList }

  // eslint-disable-next-line no-console
  console.log({ usersList, rolesList, userObj })

  const [createIssue, { loading: createingIssue }] = useMutation(
    query.NEW_ISSUE,
  )

  const [updateIssue, { loading: updateingIssue }] = useMutation(
    query.UPDATE_ISSUE,
  )

  const [createComment, { loading: creatingComment }] = useMutation(
    query.NEW_COMMENT,
  )

  const [comment, setComment] = useState('')
  const [commentSubmited, setCommentSubmited] = useState(false)

  const { dispatch, getInputProps, getRootProps, fileList } = useUploadFile({
    validationFn: files => {
      return files
    },
  })

  const WaxComment = useMemo(
    () => (
      <Editor
        onChange={data => {
          setComment(data)
        }}
        value={comment}
      />
    ),
    [commentSubmited],
  )

  return (
    <Root>
      <Modal isOpen={modalIsOpen}>
        <ModalHeader hideModal={() => setIsOpen(false)}>
          <IssueTitle>{issue?.title || ' New Issue '}</IssueTitle>
        </ModalHeader>
        <ModalBody height="60vh">
          <FormIssue
            formikFormRef={modalRef}
            readOnly={issue.id}
            usersData={usersList.map(x => ({ username: x.display, ...x }))}
            values={issue}
          />
          {issue.id && (
            <CommentsBlock canComment={issue?.id}>
              <br />
              <Label>Comments</Label>
              <IssueComments issue={issue} />
              {WaxComment}
              <Inline>
                <AlignStart>
                  <div>
                    {fileList?.length > 0 &&
                      fileList.map(fileVersion => (
                        <FileWrapper key={fileVersion.name}>
                          {fileVersion.name}
                          {!creatingComment && (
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
                              style={{ cursor: 'pointer' }}
                            >
                              x
                            </Icon>
                          )}
                        </FileWrapper>
                      ))}
                  </div>
                </AlignStart>
                <AlignEnd>
                  <span
                    {...getRootProps({
                      className: 'dropzone',
                      accept:
                        '.doc,.docx,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                      multiple: true,
                    })}
                  >
                    <input {...getInputProps({ multiple: true })} type="file" />
                    <Button
                      disabled={creatingComment}
                      icon="paperclip"
                      outline
                    />
                  </span>
                </AlignEnd>
              </Inline>
              <Button
                disabled={createingIssue || updateingIssue || creatingComment}
                onClick={async () => {
                  if (comment !== '') {
                    await createComment({
                      refetchQueries: [getOperationName(query.GET_COMMENTS)],
                      variables: {
                        issueId: issue.id,
                        content: comment,
                        type: 'comment',
                        files: fileList.map(fileVersion => ({
                          data: fileVersion,
                        })),
                      },
                    }).catch(res => {
                      console.error(res)

                      Notification({
                        message: 'Could not create comment',
                        type: 'danger',
                        title: 'Error',
                      })
                    })

                    fileList &&
                      fileList.map(fileVersion =>
                        dispatch({
                          payload: {
                            name: fileVersion.name,
                          },
                          type: 'remove',
                        }),
                      )

                    setCommentSubmited(!commentSubmited)
                    setComment('')
                  }
                }}
                status="primary"
              >
                {creatingComment ? 'Adding comment...' : 'Comment'}
              </Button>
            </CommentsBlock>
          )}
        </ModalBody>
        <StyledFooter>
          {issue.id && issue.status === 'open' && (
            <Button
              data-test-id="open-issue"
              disabled={createingIssue || updateingIssue || creatingComment}
              onClick={async () => {
                const formData = await modalRef.current.triggerSave()

                if (formData) {
                  await updateIssue({
                    refetchQueries: [
                      getOperationName(query.GET_VENDOR_ISSUESDT),
                    ],

                    variables: {
                      id: [issue.id],
                      status: 'closed',
                    },
                  })
                    .then(res => {
                      Notification({
                        type: 'success',
                        message: 'Issue closed',
                      })

                      setIsOpen(false)
                    })
                    .catch(res => {
                      Notification({
                        type: 'danger',
                        message: 'Issue could not be updated ',
                      })
                    })

                  await createComment({
                    refetchQueries: [getOperationName(query.GET_COMMENTS)],
                    variables: {
                      type: 'bot',
                      issueId: issue.id,
                      content: 'Issue closed',
                    },
                  }).catch(res => {
                    console.error(res)

                    Notification({
                      message: 'Could not create bot comment',
                      type: 'danger',
                      title: 'Error',
                    })
                  })
                }
              }}
              status="primary"
            >
              Close Issue
            </Button>
          )}
          {!issue.id && (
            <Button
              data-test-id="open-issue"
              disabled={createingIssue || updateingIssue || creatingComment}
              onClick={async () => {
                const formData = await modalRef.current.triggerSave()

                if (formData) {
                  await createIssue({
                    refetchQueries: [
                      getOperationName(query.GET_VENDOR_ISSUESDT),
                    ],
                    variables: {
                      bookComponentId,
                      ...formData,
                    },
                  })
                    .then(res => {
                      Notification({
                        type: 'success',
                        message: 'Issue saved successfully',
                      })

                      setIsOpen(false)
                    })
                    .catch(res => {
                      Notification({
                        type: 'danger',
                        message: 'Issue could not be saved ',
                      })
                    })
                }
              }}
              status="primary"
            >
              Open Issue
            </Button>
          )}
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
  bookComponentId: PropTypes.string,
  issue: PropTypes.node,
  book: PropTypes.node.isRequired,
  bookComponent: PropTypes.node.isRequired,
  modalIsOpen: PropTypes.bool,
  setIsOpen: PropTypes.func,
}

IssueModal.defaultProps = {
  bookComponentId: null,
  issue: null,
  modalIsOpen: false,
  setIsOpen: null,
}

export default IssueModal
