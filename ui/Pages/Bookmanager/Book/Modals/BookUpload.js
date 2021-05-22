/* eslint-disable prefer-object-spread */
/* eslint-disable react/jsx-key */
/* eslint-disable react/jsx-props-no-spreading */
/* eslint-disable no-plusplus */
/* eslint-disable no-debugger */
/* eslint-disable no-shadow */
/* eslint-disable no-param-reassign */
/* eslint-disable react/prop-types */
import React, { useState, useContext, useEffect } from 'react'
import { useMutation } from '@apollo/client'
import isEmpty from 'lodash/isEmpty'
import cloneDeep from 'lodash/cloneDeep'
import styled from 'styled-components'
import { ErrorText, Icon, Link, Action as ActionButton } from '@pubsweet/ui'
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
} from '../../../../components'
import { validateFilesBulkupload } from '../../../../common/utils'
import query from '../../graphql'

const Root = styled.div`
  font-family: ${th('fontInterface')};
`

const Wrapper = styled.div`
  min-height: 300px;
`

const Dropzone = styled.div`
  align-items: center;
  background-color: th('colorWhite');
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

const Warning = styled.div`
  color: #a56a00;
`

const FixedUploadConvertLoader = styled.div`
  background: #fff;
  border: 1px solid #0b65cb;
  bottom: 10%;
  color: ${th('colorPrimary')};
  padding: 10px;
  position: fixed;
  right: 2%;

  > svg,
  > span {
    color: ${th('colorPrimary')};
    margin-right: 5px;
  }
`

export default ({ book }) => {
  let convertingBookComp = []

  if (book?.bookComponents) {
    convertingBookComp = book?.bookComponents.filter(
      x =>
        x.status === 'converting' ||
        x.status === 'loading-preview' ||
        x.fileVersions[0]?.status === 'loading-preview' ||
        (x.status === 'in-review' &&
          x.fileVersions[0]?.status === 'loading-preview'),
    )
  }

  convertingBookComp = convertingBookComp.map(x => x.metadata?.filename)

  const {
    dispatch,
    getInputProps,
    getRootProps,
    fileList,
    currentFile = {},
    isValid,
  } = useUploadFile({
    validationFn: files => validateFilesBulkupload(files, convertingBookComp),
  })

  const [modalIsOpen, setIsOpen] = useState(false)

  const [isUploadEnabled, setUpload] = useState(false)
  const [uploadBookComponent] = useMutation(query.UPLOAD_CONVERT_FILE)
  const { s } = useContext(ConstantsContext)

  const conversionBulkFinished = fileList.every(f => f.status === 'uploaded')

  useEffect(() => {
    if (conversionBulkFinished) {
      setIsOpen(false)
      fileList.length = 0
    }
  }, [conversionBulkFinished])

  return (
    <Root>
      <ActionButton
        data-test-id="bookUpload"
        onClick={e => {
          setIsOpen(true)
        }}
      >
        Bulk upload
      </ActionButton>
      {!conversionBulkFinished && !modalIsOpen && !isEmpty(currentFile) && (
        <FixedUploadConvertLoader>
          <ProgressBar
            circleOneStroke="#d9edfe"
            circleTwoStroke="#0B65CB"
            progress={currentFile.percentage}
            size={30}
            strokeWidth={8}
          />
          <span>{s(`upload.${currentFile.status}`)}</span>{' '}
          <span>{currentFile.name}</span>
        </FixedUploadConvertLoader>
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
            <p>
              Bulk upload only supports uploading one or more Word documents
              using the Bookshelf Word template and styled according to the
              specifications provided in the{' '}
              <Link
                target="_blank"
                to="https://preview.ncbi.nlm.nih.gov/books/NBK310885/"
              >
                NCBI Bookshelf Author Guide
              </Link>
              . <br />
              Supplementary files must be uploaded directly to the associated
              chapter. <br />
              Document filenames: <br />
              <ul>
                <li>are limited to 19 characters in length</li>
                <li>
                  should only contain letters, numbers, hyphens, dashes,
                  periods, and underscores
                </li>
                <li>must not begin with a numeral </li>
                <li>must not contain spaces</li>
              </ul>
              Make sure each document has a unique filename. Duplicate filenames
              within one book will cause problems in the publishing process.{' '}
              <br />
              <Warning>
                WARNING! Do not modify the Word document filename for an
                existing record when you are updating it.
              </Warning>
              Please note that it can take up to 20 to 30 minutes before a
              preview is available. Any errors in preparing the preview will be
              reported before a preview may be generated.
            </p>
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
                  <FileRow key={index + 1}>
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
                      <span>
                        <ul>
                          {item.errors.length > 0
                            ? item.errors.map(error => (
                                <li>
                                  <ErrorText>{error}</ErrorText>
                                </li>
                              ))
                            : s(`upload.${item.status}`)}
                        </ul>
                      </span>
                    </RowItem>
                    <RowItemIcon>
                      {item.status === 'readyToUpload' ||
                      item.errors.length > 0 ? (
                        <Icon
                          color={th('colorError')}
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
                update: (store, { data: { uploadConvertFiles } }) => {
                  // Read the data from our cache for this query.
                  const data = cloneDeep(
                    store.readQuery({
                      query: query.GET_BOOK_USERS,
                      variables: {
                        id: book.id,
                        input: {
                          skip: 0,
                          sort: { direction: 'asc', field: ['username'] },
                          take: 10,
                        },
                      },
                    }),
                  )

                  data.getBook.divisions = uploadConvertFiles.divisions

                  store.writeQuery({
                    data,
                    query: query.GET_BOOK_USERS,
                    variables: {
                      id: book.id,
                      input: {
                        skip: 0,
                        sort: { direction: 'asc', field: ['username'] },
                        take: 10,
                      },
                    },
                  })
                },
                variables: {
                  files: fileList
                    .filter(f => f.status !== 'uploaded')
                    .map(file =>
                      Object.assign({ data: file }, { fileSize: file.size }),
                    ),
                  id: book.id,
                },
              })
            }}
            status="primary"
          >
            Upload
          </Button>
        </ModalFooter>
      </Modal>
    </Root>
  )
}
