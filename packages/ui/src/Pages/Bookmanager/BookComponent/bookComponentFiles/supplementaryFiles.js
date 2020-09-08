/* eslint-disable no-param-reassign */
/* eslint-disable jsx-a11y/anchor-is-valid */
/* eslint-disable no-shadow */
/* eslint-disable no-nested-ternary */
/* eslint-disable no-debugger */
/* eslint-disable react/prop-types */
import React, { useEffect, useState } from 'react'
import config from 'config'
import LoadingOverlay from 'react-loading-overlay'

import { useMutation } from '@apollo/react-hooks'
import { groupBy, cloneDeep, map } from 'lodash'
import { Button, TextField as uiTextField } from '@pubsweet/ui'
import { th } from '@pubsweet/ui-toolkit'
import moment from 'moment'

import styled from 'styled-components'
import { TableLocalData } from '../../../../components/Datatable'
import useUploadFile from './../../../../common/useUploadFile'
import query from '../../graphql'
import { ConfirmDeleteSupplementaryFile } from './'

const StyledLoader = styled(LoadingOverlay)`
  .MyLoader_overlay {
    background: rgba(0, 0, 0, 0.2);
  }
  &.MyLoader_wrapper--active {
    overflow: hidden;
  }
`

const StyledTableLocalData = styled(TableLocalData)`
  .ReactVirtualized__Table__rowColumn {
    color: #eee !important;
  }
`
const Actions = styled.div`
  display: flex;
  width: 100%;
  justify-content: flex-end;
`
const Center = styled.div`
  display: flex;
  width: 100%;
  justify-content: center;
`

const StyledButton = styled(Button)`
  text-transform: none;
  min-width: 0;
  white-space: break-spaces;
  line-height: calc(${th('gridUnit')} * 2);
  text-align: left;
`

const TextField = styled(uiTextField)`
  margin-bottom: 0 !important;
  width: 80%;
  max-height: 30px;
`

const RightButton = styled(Button)`
  color: ${th('colorPrimary')};
  border: ${th('borderWidth')} ${th('borderStyle')} ${th('colorPrimary')};
  border-radius: ${th('borderRadius')};
  margin-left: auto;
  background: white;
  &:hover {
    background: transparent;
  }
  &:focus {
    background: transparent;
  }
`

const ColumnRenameTitle = ({
  rowData: { name, id },
  renameFn,
  bookComponent,
}) => {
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
          <RightButton
            onClick={e => {
              openRename(false)
              renameFn(newName)
            }}
            primary
            size="small"
          >
            Save
          </RightButton>
        </>
      ) : (
        <>
          <StyledButton
            onClick={() => {
              const link = `${config['pubsweet-client'].baseUrl}/downloadFileVersion?id=${id}&category=supplementary`
              window.location.href = link
            }}
            title={newName}
          >
            {newName}
          </StyledButton>
          <RightButton
            disabled={!!bookComponent.publishedDate}
            onClick={e => openRename(true)}
            primary
            size="small"
          >
            Rename
          </RightButton>
        </>
      )}
    </>
  )
}

const ReplaceUploadFile = ({
  rowData,
  cellData,
  bookComponent,
  uploadReplaceSupplementary,
  setSupplementaryFiles,
  supplementary,
  hasMultipleVersions,
}) => {
  const { getInputProps, getRootProps } = useUploadFile()
  const { parentId } = rowData
  const maxfileVersion =
    Math.max(
      ...bookComponent.supplementaryFiles.map(o =>
        parentId === o.parentId ? Number(o.versionName) : 0,
      ),
    ) || 1
  return (
    <Actions>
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
            setSupplementaryFiles({ ...supplementary, loading: true })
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
                setSupplementaryFiles({
                  files: [...data.getBookComponent.supplementaryFiles],
                  loading: false,
                })
              },
              variables: {
                file: Object.assign({
                  data: e.currentTarget.files[0], // todo here, upload all files as now is multiple
                  fileSize: e.currentTarget.files[0].size,
                }),
                id: cellData,
              },
            })
          }}
        />
        {Number(rowData.versionName) === maxfileVersion && (
          <RightButton
            disabled={!!bookComponent.publishedDate}
            primary
            size="small"
          >
            Replace
          </RightButton>
        )}
      </span>
      {Number(rowData.versionName) === maxfileVersion && (
        <ConfirmDeleteSupplementaryFile
          disabled={!!bookComponent.publishedDate}
          fileDetails={rowData}
          hasMultipleVersions={hasMultipleVersions}
          setSupplementaryFiles={setSupplementaryFiles}
          supp_files={supplementary}
          versionName={rowData.versionName}
        />
      )}
    </Actions>
  )
}

const SupplementaryFiles = ({ files = [], bookComponent }) => {
  const { getInputProps, getRootProps } = useUploadFile()
  const [supplementary, setSupplementaryFiles] = useState({
    files: [],
    more: false,
    uploading: false,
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
      setSupplementaryFiles({ files, more: supplementary.more || false })
    }
  }, [files])
  const hasMultipleVersions = (rowData, files) => {
    const count = files.filter(i => i.parentId === rowData.parentId).length
    return count > 1
  }
  const columns = [
    {
      cellRenderer: () => ({ cellData, rowData }) => (
        <ColumnRenameTitle
          bookComponent={bookComponent}
          renameFn={newName => {
            renameSupplementaryFile({
              variables: { id: rowData.id, name: newName },
            })
            const items = supplementary.files.map(item => {
              if (item.id !== rowData.id) return item
              item.name = newName
              return item
            })
            setSupplementaryFiles({
              files: items,
              more: supplementary.more || false,
            })
          }}
          rowData={rowData}
        />
      ),
      dataKey: 'name',
      disableSort: true,
      label: 'Filename ',
      width: 900,
    },
    {
      cellRenderer: () => ({ cellData }) => <Center>V{cellData}</Center>,
      dataKey: 'versionName',
      disableSort: true,
      label: 'File Version',
      width: 200,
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
      cellRenderer: () => ({ cellData, rowData }) => (
        <ReplaceUploadFile
          bookComponent={bookComponent}
          cellData={cellData}
          hasMultipleVersions={hasMultipleVersions(rowData, files)}
          rowData={rowData}
          setSupplementaryFiles={setSupplementaryFiles}
          supplementary={supplementary}
          uploadReplaceSupplementary={uploadReplaceSupplementary}
        />
      ),
      dataKey: 'bcfId',
      disableSort: true,
      width: 600,
    },
  ]

  const groupByParentId = {}

  supplementary.files.forEach(file => {
    if (groupByParentId[file.parentId]) {
      groupByParentId[file.parentId].push(file)
    } else {
      groupByParentId[file.parentId] = [file]
    }
  })

  let dataTable = []
  map(groupByParentId, grouped => {
    grouped.sort((a, b) =>
      Number(a.versionName) < Number(b.versionName) ? 1 : -1,
    )
    dataTable = dataTable.concat(grouped)
  })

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
            '.mp4, .mov, .txt,.doc,.docx,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,.mp3,.m4a, .wav, .zip, .7z, .rar,.tar.gz',
          className: 'dropzone',
          multiple: true,
        })}
      >
        <input
          {...getInputProps({
            multiple: true,
            onChange: e => {
              setSupplementaryFiles({ ...supplementary, loading: true })
              // Promise.all(
              const files = map(e.currentTarget.files, file =>
                Object.assign({
                  data: file,
                  fileSize: file.size,
                }),
              )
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

                  data.getBookComponent.supplementaryFiles = data.getBookComponent?.supplementaryFiles?.concat(
                    uploadSupplementaryFile,
                  )

                  store.writeQuery({
                    data,
                    query: query.GET_BOOK_COMPONENT,
                    variables: {
                      id: bookComponent.bookComponentVersionId,
                    },
                  })

                  setSupplementaryFiles({
                    files: [...data.getBookComponent.supplementaryFiles],
                    loading: false,
                  })
                },
                variables: {
                  files,
                  id: bookComponent.id,
                },
              })
            },
          })}
        />
        <RightButton
          disabled={!!bookComponent.publishedDate}
          primary
          size="small"
        >
          Upload files
        </RightButton>
      </span>
      <StyledLoader
        active={supplementary.loading}
        classNamePrefix="MyLoader_"
        spinner
        text="Loading your content..."
      >
        <StyledTableLocalData
          columns={columns}
          dataTable={dataTable}
          headerHeight="50"
          highlightFirstRow
          key="book-component-files"
          noDataMessage="No files available"
          rowHeight="45"
        />
      </StyledLoader>
      {!supplementary.more ? (
        <RightButton
          onClick={() => {
            setSupplementaryFiles({ files: supplementary.files, more: true })
          }}
          // primary
          size="small"
        >
          Show all versions
        </RightButton>
      ) : (
        <RightButton
          onClick={e => {
            setSupplementaryFiles({ files: supplementary.files, more: false })
          }}
          primary
          size="small"
        >
          Show Less
        </RightButton>
      )}
    </>
  )
}

export default SupplementaryFiles
