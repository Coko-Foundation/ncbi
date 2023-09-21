/* eslint-disable prefer-object-spread */
/* eslint-disable react/jsx-props-no-spreading */
/* eslint-disable no-plusplus */
/* eslint-disable no-shadow */
/* eslint-disable no-param-reassign */
/* eslint-disable react/prop-types */
import React, { useState, useContext, useEffect } from 'react'
import { useMutation } from '@apollo/client'
import isEmpty from 'lodash/isEmpty'
import { getOperationName } from '@apollo/client/utilities'

import styled from 'styled-components'
import { v4 as uuid } from 'uuid'

import { ErrorText } from '@pubsweet/ui'
import { th } from '@pubsweet/ui-toolkit'

import ConstantsContext from '../../../../../app/constantsContext'
import useUploadFile from '../../../../common/useUploadFile'
import {
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
  ProgressBar,
  Button,
  FixedLoader,
  Icon,
  Notification,
} from '../../../../components'
import {
  validateFilesBulkupload,
  validateXMLFilesBulkupload,
  WordBulkUploadText,
  PDFBulkUploadText,
  XMLBulkUploadText,
} from '../../../../common/utils'
import query from '../../graphql'

const Wrapper = styled.div`
  min-height: 300px;
`

const Dropzone = styled.div`
  align-items: center;
  background-color: th('colorBackground');
  border: 2px dashed
    ${props => (!props.isDragging ? th('colorBorder') : th('colorPrimary'))};
  display: flex;
  flex-direction: column;
  flex-grow: 1;
  height: 100px;
  justify-content: center;
  margin: 0 8px;
  margin: 8px;
  padding: 0;
`

const FileList = styled.div`
  background-color: #fff;
  color: black;
  display: flex;
  flex-direction: column;
  font-family: ${props => props.theme.fontInterface};
  margin: 0 8px;
`

const FileRow = styled.div`
  align-content: stretch;
  align-items: center;
  display: flex;
  font-family: ${props => props.theme.fontInterface};
  justify-content: space-between;
  padding: 10px 0px 10px 0px;
  width: 60%;

  &:hover {
    background: #eee;
  }
`

const RowItem = styled.div`
  align-items: center;
  flex-basis: 0;
  flex-grow: 1;
`

const RowItemIcon = styled.div`
  flex: 0 1 40px;
`

export default ({ book }) => {
  let convertingBookComp = []

  const notAllowedStatuses = [
    'failed',
    'publish-failed',
    'converting',
    'loading-preview',
    'publishing',
  ]

  if (book?.bookComponents) {
    convertingBookComp = book?.bookComponents.filter(
      x =>
        notAllowedStatuses.includes(x.status) ||
        (x.convertedFile?.length > 0 &&
          x.convertedFile[0]?.status === 'loading-preview') ||
        (x.status === 'in-review' &&
          x.convertedFile?.length > 0 &&
          x.convertedFile[0]?.status === 'loading-preview'),
    )
  }

  convertingBookComp = convertingBookComp.map(x => ({
    filename: x.metadata?.filename?.replace(/\.[^/.]+$/, ''),
    status: x.status,
  }))

  const { workflow } = book

  const {
    dispatch,
    getInputProps,
    getRootProps,
    fileList,
    currentFile = {},
    isValid,
  } = useUploadFile({
    validationFn: files =>
      workflow !== 'xml'
        ? validateFilesBulkupload(files, convertingBookComp, workflow)
        : validateXMLFilesBulkupload(files, convertingBookComp, workflow),
  })

  const [modalIsOpen, setIsOpen] = useState(false)

  const [isUploadEnabled, setUpload] = useState(false)
  const [uploadBookComponent] = useMutation(query.UPLOAD_CONVERT_FILE_OPTIMIZED)
  const { s } = useContext(ConstantsContext)

  const conversionBulkFinished =
    fileList?.length > 0 && fileList.every(f => f.status === 'uploaded')

  useEffect(() => {
    if (conversionBulkFinished) {
      setIsOpen(false)
      fileList.length = 0
    }
  }, [conversionBulkFinished])

  return (
    <>
      <Button
        data-test-id="bookUpload"
        icon="upload"
        onClick={e => {
          setIsOpen(true)
        }}
        status="primary"
      >
        Upload chapters
      </Button>

      {!conversionBulkFinished && !modalIsOpen && !isEmpty(currentFile) && (
        <FixedLoader hideSpiner>
          <ProgressBar
            circleOneStroke="#d9edfe"
            circleTwoStroke="#0B65CB"
            progress={currentFile.percentage}
            size={30}
            strokeWidth={8}
          />
          <span>{s(`upload.${currentFile.status}`)}</span>{' '}
          <span>{currentFile.name}</span>
        </FixedLoader>
      )}

      <Modal isOpen={modalIsOpen}>
        <ModalHeader
          hideModal={() => {
            dispatch({
              type: 'removeConverted',
            })

            setIsOpen(false)
          }}
          minimize
        >
          Upload
        </ModalHeader>

        <ModalBody>
          <>
            {workflow === 'word' && <WordBulkUploadText />}

            {workflow === 'pdf' && <PDFBulkUploadText />}

            {workflow === 'xml' && <XMLBulkUploadText />}

            <Wrapper>
              <Dropzone {...getRootProps({ className: 'dropzone' })}>
                <input
                  {...getInputProps({
                    onClick: () => {
                      setUpload(false)

                      dispatch({
                        type: 'removeConverted',
                      })
                    },
                  })}
                  multiple
                />

                <div>
                  <Button status="primary">Select files</Button>

                  <br />

                  <span> or drop files here</span>
                </div>
              </Dropzone>

              <FileList>
                {fileList.map((item, index) => (
                  // eslint-disable-next-line react/no-array-index-key
                  <FileRow data-test-id={item.name} key={index + 1}>
                    <RowItemIcon>
                      {item.progress ? (
                        <ProgressBar
                          circleOneStroke="#d9edfe"
                          circleTwoStroke="#0B65CB"
                          progress={item.progress}
                          size={30}
                          strokeWidth={8}
                        />
                      ) : null}
                    </RowItemIcon>

                    <RowItem>
                      <span>{item.name}</span>
                    </RowItem>

                    <RowItem>
                      <div>
                        <ul>
                          {item.errors.length > 0
                            ? item.errors.map(error => (
                                <li key={uuid()}>
                                  <ErrorText>{error}</ErrorText>
                                </li>
                              ))
                            : s(`upload.${item.status}`)}
                        </ul>
                      </div>
                    </RowItem>

                    <RowItemIcon>
                      {item.status === 'readyToUpload' ||
                      item.errors.length > 0 ? (
                        <Icon
                          color="colorError"
                          onClick={() => {
                            dispatch({
                              payload: {
                                name: item.name,
                              },
                              type: 'remove',
                            })
                          }}
                        >
                          x-circle
                        </Icon>
                      ) : null}
                    </RowItemIcon>
                  </FileRow>
                ))}
              </FileList>
            </Wrapper>
          </>
        </ModalBody>

        <ModalFooter>
          <Button
            data-test-id="book-uplaod"
            disabled={!isValid || isUploadEnabled}
            onClick={async () => {
              setUpload(true)

              dispatch({
                payload: {
                  update: {
                    progress: 1,
                    status: 'uploading',
                  },
                },
                type: 'update',
              })

              uploadBookComponent({
                refetchQueries: [getOperationName(query.GET_BOOK_USERS)],
                variables: {
                  files: fileList
                    .filter(f => f.status !== 'uploaded')
                    .map(file => Object.assign({ data: file })),
                  id: book.id,
                  category: 'source',
                },
              })
                .catch(err => {
                  console.error(err)

                  Notification({
                    message: 'Could not upload',
                    type: 'danger',
                    title: 'Error',
                  })
                })
                .finally(() => setIsOpen(false))
            }}
            status="primary"
          >
            Upload
          </Button>
        </ModalFooter>
      </Modal>
    </>
  )
}
