/* eslint-disable no-restricted-globals */
/* eslint-disable no-param-reassign */
/* eslint-disable no-shadow */
/* eslint-disable react/prop-types */
/* eslint-disable no-unused-vars */
import React, { useState } from 'react'
import styled from 'styled-components'
import {
  ActionBar as uiActionBar,
  ButtonGroup,
  Button,
} from '../../../../components'
import FeedBack from './FeedBack'

const Wrapper = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;

  > div:first-child {
    flex-grow: 1;
  }
`

const ActionBar = styled(uiActionBar)`
  bottom: 0;
  position: fixed;
  width: 100%;
`

const NoPreviewNote = styled.div`
  align-content: center;
  align-items: center;
  align-self: center;
  display: flex;
  justify-content: center;
`

const Preview = ({ values }) => {
  location.hash = 'preview'

  const [previewLink, setLink] = useState(null)

  const [modalIsOpen, setIsOpen] = useState(false)

  const userRoles = values.teams.filter(item => item.role === 'previewer')

  const users = userRoles[0]?.members.filter(user => user.status === 'enabled')

  const previewers = (users || []).map(function getUser(item) {
    return {
      id: item.user.id,
      name: `${item.user.givenName} ${item.user.surname}`,
    }
  })

  let previewTabText = 'No preview available'

  if (
    values.status === 'loading-preview' ||
    (values.fileVersions?.length > 0 &&
      values.fileVersions[0]?.status === 'loading-preview')
  ) {
    previewTabText = 'Preview will display when file converts successfully.'
  } else if (values?.status === 'error') {
    previewTabText =
      'No preview available. Resolve errors to generate the preview.'
  } else if (values?.status === 'newVersion') {
    previewTabText = 'Upload a file to generate a preview.'
  }

  let previewContent = <NoPreviewNote>{previewTabText}</NoPreviewNote>
  let notValidToPrePublish = true

  if (previewLink !== '' && previewLink !== null) {
    notValidToPrePublish = false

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

  return (
    <Wrapper>
      {previewContent}
      <ActionBar
        leftComponent={
          <ButtonGroup>
            {/* <ConfirmPublishing
              book={book}
              bookComponents={values ? [values] : []}
              data-test-id="save-book-component-metadata"
              disabled={
                notValidToPrePublish || !(values?.status === 'pre-published')
              }
              key="1"
              primary
            /> */}

            <Button
              data-test-id="save-book-component-metadata"
              // disabled={true disableReadyToPublish(values)}
              disabled
              key="2"
              onClick={() => {}}
              secondary
              size="small"
            >
              Ready to publish
            </Button>
          </ButtonGroup>
        }
        rightComponent={
          <FeedBack
            book={values}
            data-test-id="book-feedback"
            disabled={
              (notValidToPrePublish && values?.status !== 'in-review') ||
              values?.status === 'converting' ||
              values?.status === 'newVersion'
            }
            disableOptions={
              values?.status === 'in-review' &&
              values.fileVersions[0].status === 'converting'
            }
            key="3"
            primary
          />
        }
      />
      {/* <ReadyToPublishModal
        columns={columns}
        componentTitle={values?.title}
        confirmAction={setReadyToPublish}
        data={getReviewData()}
        hideModal={() => setIsOpen(false)}
        modalIsOpen={modalIsOpen}
        setIsOpen={setIsOpen}
        title="Ready to publish"
      /> */}
    </Wrapper>
  )
}

export default Preview
