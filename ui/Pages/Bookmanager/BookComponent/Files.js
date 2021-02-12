/* eslint-disable react/jsx-props-no-spreading */
/* eslint-disable jsx-a11y/anchor-is-valid */
/* eslint-disable sort-keys */
/* eslint-disable jsx-a11y/label-has-for */
/* eslint-disable react/prop-types */
import React from 'react'
import { useMutation } from '@apollo/client'
import { getOperationName } from '@apollo/client/utilities'
import { ErrorText, Link } from '@pubsweet/ui'
import { th, lighten, grid } from '@pubsweet/ui-toolkit'
import 'react-datepicker/dist/react-datepicker.css'
import styled from 'styled-components'
import SourceConvertedFiles from './bookComponentFiles/sourceConvertedFiles'
import SupplementaryFiles from './bookComponentFiles/supplementaryFiles'

import SupportFiles from './bookComponentFiles/supportFiles'
import ImageFiles from './bookComponentFiles/imageFiles'
import ReviewFiles from './bookComponentFiles/reviewFiles'
import {
  ProgressBar,
  Notification,
  Button,
  ButtonGroup,
  Accordion,
} from '../../../components'

import useUploadFile from '../../../common/useUploadFile'
import query from '../graphql'

const Line = styled.div`
  border: 1px solid ${lighten('colorPrimary', 0.8)};
  height: 1px;
  margin: ${th('gridUnit')} 0 ${th('gridUnit')};
`

const FileUpload = styled.span`
  border: 1px solid #eee;
  display: flex;
  margin: ${th('gridUnit')};
  padding: calc(${th('gridUnit')}*2);
`

const FileName = styled.span`
  align-items: center;
  display: flex;
  margin-right: ${grid(1)};
`

const Wraper = styled.div`
  flex-direction: column;
  margin-left: ${th('gridUnit')};
  padding: ${th('gridUnit')};
`

const AccordionWraper = styled.div`
  display: flex;
  flex-direction: column;
`

const checkFileNames = (file1, file2) =>
  file2 &&
  file1 &&
  file2.replace(/\.[^/.]+$/, '') !== file1.replace(/\.[^/.]+$/, '')

const Files = ({ values = {} }) => {
  // eslint-disable-next-line no-restricted-globals
  location.hash = 'files'

  const [uploadBookComponent, { loading, error: uploadError }] = useMutation(
    query.UPLOAD_CONVERT_FILE,
  )

  const {
    dispatch,
    getInputProps,
    getRootProps,
    fileList: [fileVersion],
    open,
  } = useUploadFile()

  const saveFileVersion = () => {
    uploadBookComponent({
      refetchQueries: [
        getOperationName(query.GET_BOOK_USERS),
        getOperationName(query.GET_BOOK_COMPONENT),
      ],
      variables: {
        files: [{ fileSize: fileVersion.size, data: fileVersion }],
        id: values.bookId,
      },
    }).then(() => {
      dispatch({
        payload: {
          name: fileVersion.name,
        },
        type: 'remove',
      })
    })

    // eslint-disable-next-line no-unused-expressions
    uploadError
      ? Notification({
          message: 'Could not upload file ',
          type: 'danger',
          title: 'Error',
        })
      : null
  }

  const isFileConverting =
    values.status === 'converting' ||
    (values?.fileVersions.length > 0 &&
      values?.fileVersions[0].status === 'converting')

  let disableUploadButton = values?.publishedDate || isFileConverting

  const checkFileName = checkFileNames(
    values?.publishedVersions[0]?.metadata.filename,
    fileVersion?.name,
  )

  disableUploadButton = disableUploadButton || checkFileName

  return (
    <Wraper>
      <Accordion
        headerRightComponent={[
          <span
            key="upload_btn"
            {...getRootProps({
              className: 'dropzone',
              accept:
                '.doc,.docx,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document',
              multiple: false,
              onClick: e => {
                e.stopPropagation()
                open()
              },
            })}
          >
            <input {...getInputProps({ multiple: false })} />
            <Button disabled={disableUploadButton} icon="plus" status="primary">
              Upload file version
            </Button>
          </span>,
        ]}
        label="Book Component"
        startExpanded
      >
        <AccordionWraper>
          {fileVersion?.name && (
            <>
              <FileUpload>
                {fileVersion?.progress ? (
                  <ProgressBar
                    circleOneStroke="#d9edfe"
                    circleTwoStroke="#0B65CB"
                    progress={fileVersion?.progress}
                    size={30}
                    strokeWidth={8}
                  />
                ) : null}
                <FileName>
                {fileVersion.name}
                </FileName>
                <ButtonGroup>
                  <Button
                    disabled={disableUploadButton || loading}
                    onClick={() => saveFileVersion()}
                    outlined
                    status="primary"
                  >
                    {loading ? `Saving...` : 'Save'}
                  </Button>{' '}
                  <Button
                    disabled={loading}
                    onClick={() => {
                      dispatch({
                        payload: {
                          name: fileVersion.name,
                        },
                        type: 'remove',
                      })
                    }}
                    outlined
                    status="primary"
                  >
                    Remove
                  </Button>
                </ButtonGroup>
              </FileUpload>
              {checkFileName ? (
                <ErrorText>
                  Filename does not match previous version (
                  {values?.publishedVersions[0]?.metadata.filename})
                </ErrorText>
              ) : null}
            </>
          )}
          <SourceConvertedFiles
            bookComponent={values}
            files={values.fileVersions}
          />
        </AccordionWraper>
      </Accordion>
      <Line />
      <Accordion label="Supplementary">
        <SupplementaryFiles
          bookComponent={values}
          files={values.supplementaryFiles}
        />
      </Accordion>
      <Line />
      <Accordion label="Images">
        <ImageFiles files={values?.fileVersions || []} />
      </Accordion>
      <Line />
      <Accordion label="Support">
        <SupportFiles files={values?.fileVersions || []} />
      </Accordion>
      <Line />
      <Accordion label="Review">
        <ReviewFiles files={values?.reviewsFiles || []} />
      </Accordion>
      <Line />
    </Wraper>
  )
}

export default Files
