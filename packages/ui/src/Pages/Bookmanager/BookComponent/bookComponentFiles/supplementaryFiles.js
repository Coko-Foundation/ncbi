/* eslint-disable no-debugger */
/* eslint-disable react/prop-types */
import React, { useEffect, useState } from 'react'

import { useMutation } from '@apollo/react-hooks'
import { groupBy, cloneDeep } from 'lodash'
import { Button, IconButton, TextField as uiTextField } from '@pubsweet/ui'
import { th } from '@pubsweet/ui-toolkit'
import moment from 'moment'

import styled from 'styled-components'
import { TableLocalData } from '../../../../components/Datatable'
import useUploadFile from './../../../../common/useUploadFile'
import query from '../../graphql'

const StyledTableLocalData = styled(TableLocalData)`
  .ReactVirtualized__Table__rowColumn {
    color: #eee !important;
  }
`

const StyledButton = styled(Button)`
  text-transform: none;
  min-width: 0;
`

const TextField = styled(uiTextField)`
  margin-bottom: 0 !important;
  width: 100%;
`

const NewButton = styled(Button)`
  color: ${th('colorPrimary')};
  border: ${th('borderWidth')} ${th('borderStyle')} ${th('colorPrimary')};
  border-radius: ${th('borderRadius')};
  margin-left: auto;
  background: white;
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

const ColumnRenameTitle = ({ name, renameFn, bookComponent }) => {
  const [rename, openRename] = useState(false)
  const [newName, setNewName] = useState(name)
  useEffect(() => {
    setNewName(name)
  }, [name])
  return (
    <>
      {rename ? (
        <>
          <TextField
            onChange={e => {
              setNewName(e.currentTarget.value)
            }}
            value={newName}
          />
          <NewButton
            onClick={e => {
              openRename(false)
              renameFn(newName)
            }}
            primary
          >
            Save
          </NewButton>
        </>
      ) : (
        <>
          <StyledButton>{newName}</StyledButton>
          <NewButton
            disabled={!!bookComponent.publishedDate}
            onClick={e => openRename(true)}
            primary
          >
            Rename
          </NewButton>
        </>
      )}
    </>
  )
}

const ReplaceUploadFile = ({
  cellData,
  bookComponent,
  uploadReplaceSupplementary,
}) => {
  const { getInputProps, getRootProps } = useUploadFile()
  return (
    <>
      <span
        {...getRootProps({
          accept:
            '.doc,.docx,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document',
          className: 'dropzone',
          multiple: false,
        })}
      >
        <input
          {...getInputProps({
            multiple: false,
          })}
          onChange={e => {
            uploadReplaceSupplementary({
              update: (store, { data: { uploadReplaceSupplementaryFile } }) => {
                const data = cloneDeep(
                  store.readQuery({
                    query: query.GET_BOOK_COMPONENT,
                    variables: {
                      id: bookComponent.bookComponentVersionId,
                    },
                  }),
                )
                data.getBookComponent.supplementaryFiles.push(
                  uploadReplaceSupplementaryFile,
                )

                store.writeQuery({
                  data,
                  query: query.GET_BOOK_COMPONENT,
                  variables: {
                    id: bookComponent.bookComponentVersionId,
                  },
                })
              },
              variables: {
                file: Object.assign({
                  data: e.currentTarget.files[0],
                  fileSize: e.currentTarget.files[0].size,
                }),
                id: cellData,
              },
            })
          }}
        />
        <NewButton disabled={!!bookComponent.publishedDate} primary>
          Replace file
        </NewButton>
      </span>
      <IconButton color="red" icon="trash-2" onClick={() => {}} />
    </>
  )
}

const SupplementaryFiles = ({ files = [], bookComponent }) => {
  const { getInputProps, getRootProps } = useUploadFile()
  const [supplementary, setSupplementaryFiles] = useState({
    files: [],
    more: false,
  })
  const [uploadSupplementaryFiles] = useMutation(
    query.UPLOAD_SUPPLEMENTARY_FILE,
  )

  const [uploadReplaceSupplementary] = useMutation(
    query.UPLOAD_REPLACE_SUPPLEMENTARY_FILE,
  )

  const [renameSupplementaryFile] = useMutation(query.RENAME_SUPPLEMENTARY_FILE)

  useEffect(() => {
    if (files.length > 0) {
      setSupplementaryFiles({ files, more: false })
    }
  }, [files])

  const columns = [
    {
      cellRenderer: () => ({ cellData, rowData }) => (
        <ColumnRenameTitle
          bookComponent={bookComponent}
          name={cellData}
          renameFn={newName =>
            renameSupplementaryFile({
              variables: { id: rowData.id, name: newName },
            })
          }
        />
      ),
      dataKey: 'name',
      disableSort: true,
      label: 'Source ',
    },
    {
      cellRenderer: () => ({ cellData }) => (
        <>
          {' '}
          {moment
            .utc(cellData)
            .utcOffset(moment().utcOffset())
            .format('L LT')}{' '}
          by Admin
        </>
      ),
      dataKey: 'created',
      disableSort: true,
      label: 'Uploaded ',
      width: 450,
    },
    {
      cellRenderer: () => ({ cellData }) => <>V{cellData}</>,
      dataKey: 'versionName',
      disableSort: true,
      label: 'File Version',
      width: 200,
    },
    {
      cellRenderer: () => ({ cellData }) => (
        <ReplaceUploadFile
          bookComponent={bookComponent}
          cellData={cellData}
          uploadReplaceSupplementary={uploadReplaceSupplementary}
        />
      ),
      dataKey: 'bcfId',
      disableSort: true,
      label: 'File Version',
      width: 600,
    },
  ]

  let dataTable = supplementary.files
  if (!supplementary.more) {
    dataTable = Object.entries(
      groupBy(supplementary.files, item => item.parentId),
    ).map(entries =>
      entries[1].reduce((prev, current) =>
        prev.versionName > current.versionName ? prev : current,
      ),
    )
  }

  return (
    <>
      <span
        {...getRootProps({
          accept:
            '.doc,.docx,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document',
          className: 'dropzone',
          multiple: false,
        })}
      >
        <input
          {...getInputProps({
            multiple: false,
            onChange: e => {
              uploadSupplementaryFiles({
                update: (store, { data: { uploadSupplementaryFile } }) => {
                  const data = cloneDeep(
                    store.readQuery({
                      query: query.GET_BOOK_COMPONENT,
                      variables: {
                        id: bookComponent.bookComponentVersionId,
                      },
                    }),
                  )
                  data.getBookComponent.supplementaryFiles.push(
                    uploadSupplementaryFile,
                  )

                  store.writeQuery({
                    data,
                    query: query.GET_BOOK_COMPONENT,
                    variables: {
                      id: bookComponent.bookComponentVersionId,
                    },
                  })
                },
                variables: {
                  file: Object.assign({
                    data: e.currentTarget.files[0],
                    fileSize: e.currentTarget.files[0].size,
                  }),
                  id: bookComponent.id,
                },
              })
            },
          })}
        />
        <NewButton disabled={!!bookComponent.publishedDate} primary>
          Upload file
        </NewButton>
      </span>
      <StyledTableLocalData
        columns={columns}
        dataTable={dataTable}
        headerHeight="50"
        highlightFirstRow
        key="book-component-files"
        noDataMessage="No files available"
        rowHeight="45"
      />
      {!supplementary.more ? (
        <NewButton
          onClick={() => {
            setSupplementaryFiles({ files: supplementary.files, more: true })
          }}
          primary
          size="small"
        >
          Show all versions
        </NewButton>
      ) : (
        <NewButton
          onClick={e => {
            setSupplementaryFiles({ files: supplementary.files, more: false })
          }}
          primary
          size="small"
        >
          Show Less
        </NewButton>
      )}
    </>
  )
}

export default SupplementaryFiles
