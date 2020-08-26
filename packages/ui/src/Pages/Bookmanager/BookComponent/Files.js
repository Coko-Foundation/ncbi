/* eslint-disable no-restricted-globals */
/* eslint-disable no-param-reassign */
/* eslint-disable jsx-a11y/anchor-is-valid */
/* eslint-disable no-debugger */
/* eslint-disable sort-keys */
/* eslint-disable jsx-a11y/label-has-for */
/* eslint-disable no-unused-expressions */
/* eslint-disable react/prop-types */
import React from 'react'
import { useMutation } from '@apollo/react-hooks'
import { getOperationName } from 'apollo-utilities'
import { Accordion, Button } from '@pubsweet/ui'
import { th, lighten } from '@pubsweet/ui-toolkit'
import 'react-datepicker/dist/react-datepicker.css'
import styled from 'styled-components'
import SourceConvertedFiles from './bookComponentFiles/sourceConvertedFiles'
import SupplementaryFiles from './bookComponentFiles/supplementaryFiles'

import SupportFiles from './bookComponentFiles/supportFiles'
import ImageFiles from './bookComponentFiles/imageFiles'
import { ProgressBar, Notification } from './../../../components'
import useUploadFile from './../../../common/useUploadFile'
import query from '../graphql'

const Line = styled.div`
  height: 1px;
  border: 1px solid ${lighten('colorPrimary', 0.8)};
  margin: ${th('gridUnit')} 0 ${th('gridUnit')};
`
const FileUpload = styled.span`
  margin: ${th('gridUnit')};
  border: 1px solid #eee;
  padding: calc(${th('gridUnit')}*2);
`

const NewButton = styled(Button)`
  color: ${th('colorPrimary')};
  border: ${th('borderWidth')} ${th('borderStyle')} ${th('colorPrimary')};
  border-radius: ${th('borderRadius')};

  background: white;
  margin: 0;
  padding-top: 0;
  padding-bottom: 0;
  height: 35px;

  &:hover {
    background: transparent;
  }
  &:focus {
    background: transparent;
  }
`

const OutlineButton = styled(Button)`
  color: ${th('colorPrimary')};
  border: ${th('borderWidth')} ${th('borderStyle')} ${th('colorPrimary')};
  border-radius: ${th('borderRadius')};

  background: white;
  margin: 10px;
  padding-top: 0;
  padding-bottom: 0;
  height: 35px;

  &:hover {
    color: white;
    background: transparent;
  }
  &:focus {
    color: white;
    background: transparent;
  }
`

const Wraper = styled.div`
  flex-direction: column;
  padding: ${th('gridUnit')};
  margin-left: ${th('gridUnit')};
`
const AccordionWraper = styled.div`
  display: block;
  flex-direction: column;
`

const checkFileNames = (file1, file2) =>
  file2 &&
  file1 &&
  file2.replace(/\.[^/.]+$/, '') !== file1.replace(/\.[^/.]+$/, '')

const Files = ({ values = {} }) => {
  location.hash = 'files'
  const [
    uploadBookComponentVersion,
    { loading, error: uploadError },
  ] = useMutation(query.UPLOAD_FILE_VERSION)

  const {
    dispatch,
    getInputProps,
    getRootProps,
    fileList: [fileVersion],
    currentFile: currentStatus,
  } = useUploadFile()

  const saveFileVersion = () => {
    uploadBookComponentVersion({
      refetchQueries: [
        getOperationName(query.GET_BOOK_USERS),
        getOperationName(query.GET_BOOK_COMPONENT),
      ],
      variables: {
        file: Object.assign({
          fileSize: fileVersion.size,
          data: fileVersion,
        }),
        id: values.bookComponentVersionId,
      },
    }).then(() => {
      dispatch({
        payload: {
          name: fileVersion.name,
        },
        type: 'remove',
      })
    })

    uploadError
      ? Notification({
          message: 'Could not upload file ',
          type: 'danger',
          title: 'Error',
        })
      : null
  }

  let disableUploadButton = values?.publishedDate
  disableUploadButton =
    disableUploadButton ||
    checkFileNames(
      values?.publishedVersions[0]?.metadata.filename,
      fileVersion?.name,
    )
  return (
    <Wraper>
      <Accordion label="Book Component" startExpanded>
        <AccordionWraper>
          <span
            {...getRootProps({
              className: 'dropzone',
              accept:
                '.doc,.docx,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document',
              multiple: false,
            })}
          >
            <input {...getInputProps({ multiple: false })} />
            <NewButton disabled={disableUploadButton} primary>
              Upload file version
            </NewButton>
          </span>
          {fileVersion?.name && (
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

              {fileVersion.name}
              <OutlineButton
                disabled={disableUploadButton || loading}
                onClick={() => saveFileVersion()}
                primary
              >
                {loading ? `Saving... (${fileVersion?.progress}%) ` : 'Save'}
              </OutlineButton>

              <OutlineButton
                disabled={loading}
                onClick={() => {
                  dispatch({
                    payload: {
                      name: fileVersion.name,
                    },
                    type: 'remove',
                  })
                }}
                primary
              >
                Remove
              </OutlineButton>
            </FileUpload>
          )}
          <SourceConvertedFiles files={values.fileVersions} />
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
    </Wraper>
  )
}
export default Files
