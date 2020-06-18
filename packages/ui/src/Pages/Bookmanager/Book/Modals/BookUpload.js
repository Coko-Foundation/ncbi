/* eslint-disable no-debugger */
/* eslint-disable no-shadow */
/* eslint-disable no-param-reassign */
/* eslint-disable react/prop-types */
import React, { useState, useEffect } from 'react'
import { useMutation, useSubscription } from '@apollo/react-hooks'
import isEmpty from 'lodash/isEmpty'
import cloneDeep from 'lodash/cloneDeep'
import styled from 'styled-components'
import Modal from 'react-modal'
import { Button, Icon } from '@pubsweet/ui'
import { th } from '@pubsweet/ui-toolkit'
import {
  Modal as CreateModal,
  ModalBody,
  ModalFooter,
  ModalHeader,
  ProgressBar,
} from '../../../../components'

import query from '../../graphql'

Modal.setAppElement('#root')
Modal.defaultStyles.overlay.backgroundColor = 'rgba(0,0,0,0.8)'

const Root = styled.div`
  font-family: ${th('fontInterface')};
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

const Wrapper = styled.div`
  min-height: 300px;
`

const Dropzone = styled.div`
  height: 100px;
  flex-grow: 1;
  background-color: #fff;
  border: 2px dashed
    ${props => (!props.isDragging ? th('colorBorder') : th('colorPrimary'))};
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 8px;
  flex-direction: column;
  margin: 8px;
  padding: 0;
`

const FileList = styled.div`
  background-color: #fff;
  color: black;
  margin: 0 8px;
  font-family: ${props => props.theme.fontInterface};
  display: flex;
  flex-direction: column;
`

const FileRow = styled.div`
  display: flex;
  width: 80%;
  font-family: ${props => props.theme.fontInterface};
  align-content: stretch;
  justify-content: space-between;
  padding: 10px 0px 10px 0px;
  align-items: center;
  &:hover {
    background: #eee;
  }
`

const RowItem = styled.div`
  flex-grow: 1;
  flex-basis: 0;
  align-items: center;
`

const RowItemIcon = styled.div`
  flex: 0 1 40px;
`

const RowItemStatus = styled.div`
  flex: 0 1 100px;
`

const StyledModal = styled(Modal)`
  > div {
    width: 100%;
  }

  position: fixed;
  top: 50%;
  left: 50%;
  -webkit-transform: translate(-50%, -50%);
  transform: translate(-50%, -50%);
  width: 90%;
`

const FixedUploadConvertLoader = styled.div`
  position: fixed;
  bottom: 2%;
  right: 2%;
  padding: 10px;
  border: 1px solid #0b65cb;
  background: #fff;
  > svg,
  > span {
    margin-right: 5px;
  }
`

export default ({ book }) => {
  const [modalIsOpen, setIsOpen] = useState(false)
  const [uploadBookComponent] = useMutation(query.UPLOAD_CONVERT_FILE)
  const { data } = useSubscription(query.UPLOAD_PROGRESS)

  const [dragging, setDragging] = useState(false)
  const [fileList, setFileList] = useState([])
  const inputReference = React.createRef()

  const handleDragEnter = e => {
    e.preventDefault()
    e.stopPropagation()
    if (e.dataTransfer.items && e.dataTransfer.items.length > 0) {
      setDragging(true)
    }
  }
  const handleDragLeave = e => {
    e.preventDefault()
    e.stopPropagation()
    setDragging(false)
  }
  const handleDragOver = e => {
    e.preventDefault()
    e.stopPropagation()
    setDragging(true)
  }
  const handleDrop = e => {
    e.preventDefault()
    e.stopPropagation()
    setDragging(false)
    const dt = e.dataTransfer
    const { files } = dt
    const filesArray = []
    // eslint-disable-next-line no-plusplus
    for (let i = 0; i < files.length; i++) {
      filesArray.push(Object.assign(files[i], { progress: 0 }))
    }
    const original = new Set(fileList.map(d => d.name))
    const merged = [
      ...filesArray.filter(d => !original.has(d.name)),
      ...fileList,
    ]

    setFileList(merged)
  }

  const fileUploadAction = () => {
    setDragging(true)
    inputReference.current.click()
  }

  const fileUploadInputChange = e => {
    const filesArray = []
    const { files } = e.target
    // eslint-disable-next-line no-plusplus
    for (let i = 0; i < files.length; i++) {
      filesArray.push(Object.assign(files[i], { progress: 0, status: null }))
    }
    const original = new Set(fileList.map(d => d.name))
    const merged = [
      ...filesArray.filter(d => !original.has(d.name)),
      ...fileList,
    ]

    setFileList(merged)
    setDragging(false)
  }

  const removeItem = index => {
    const allItems = fileList
    allItems.splice(index, 1)
    setFileList([...allItems])
  }

  useEffect(() => {
    if (data && data.uploadConvertFileProgress) {
      fileList.map((file, index) => {
        if (file.name === data.uploadConvertFileProgress.file) {
          file.progress = data.uploadConvertFileProgress.percentage
          file.status = data.uploadConvertFileProgress.status
        }
        return file
      })
      setFileList([...fileList])
    }
  }, [data])

  if (fileList.length > 0 && fileList.every(f => f.status === 'converted')) {
    setFileList([])
  }

  const currentStatus =
    fileList.find(file => {
      if (!data) return false
      return file.name === data.uploadConvertFileProgress.file
    }) || {}
  return (
    <Root>
      <NewButton
        dataTestId="book-metadata"
        onClick={e => {
          setIsOpen(true)
        }}
        primary
        size="small"
      >
        Bulk upload
      </NewButton>
      {!modalIsOpen && !isEmpty(currentStatus) && (
        <FixedUploadConvertLoader>
          <ProgressBar
            circleOneStroke="#d9edfe"
            circleTwoStroke="#0B65CB"
            progress={currentStatus.percentage}
            size={30}
            strokeWidth={8}
          />
          <span>{currentStatus.status}</span> <span>{currentStatus.name}</span>
        </FixedUploadConvertLoader>
      )}
      <StyledModal isOpen={modalIsOpen}>
        <CreateModal>
          <ModalHeader hideModal={() => setIsOpen(false)}>
            Bulk upload
          </ModalHeader>
          <ModalBody>
            <>
              Explanation about the bulk upload <br />
              <Wrapper>
                <Dropzone
                  isDragging={dragging}
                  onClick={fileUploadAction}
                  onDragEnter={handleDragEnter}
                  onDragLeave={handleDragLeave}
                  onDragOver={handleDragOver}
                  onDrop={handleDrop}
                >
                  <input
                    multiple
                    onChange={fileUploadInputChange}
                    ref={inputReference}
                    style={{ opacity: 0 }}
                    type="file"
                  />
                  <NewButton primary>Select files</NewButton>{' '}
                  <span> or drop files here</span>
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
                      {item.status && (
                        <RowItemStatus>{item.status}</RowItemStatus>
                      )}
                      <RowItem>
                        <span>{item.name}</span>
                      </RowItem>
                      <RowItem>{item.type}</RowItem>
                      <RowItemIcon>
                        {item.progress < 100 && (
                          <Icon
                            color={th('colorError')}
                            onClick={() => removeItem(index)}
                          >
                            x-circle
                          </Icon>
                        )}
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
              onClick={async () => {
                fileList.map(file => {
                  file.progress = 1
                  // file.status = 'uploading ...'
                  return file
                })

                setFileList([...fileList])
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

                    data.getBook.divisions = cloneDeep(
                      data.getBook.divisions.map(div => {
                        ;(uploadConvertFiles || []).forEach(
                          uploadConvertFile => {
                            if (div.id === uploadConvertFile.divisionId) {
                              div.bookComponents.push(uploadConvertFile)
                            }
                          },
                        )
                        return div
                      }),
                    )

                    // Write our data back to the cache.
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
                    files: fileList.map(file =>
                      Object.assign({ data: file }, { fileSize: file.size }),
                    ),
                    id: book.id,
                  },
                })
              }}
              primary
            >
              Upload
            </Button>
          </ModalFooter>
        </CreateModal>
      </StyledModal>
    </Root>
  )
}
