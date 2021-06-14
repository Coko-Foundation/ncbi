/* eslint-disable react/prop-types */
import React, { useState } from 'react'
import config from 'config'
import styled from 'styled-components'
import { Link } from '@pubsweet/ui'

import useUploadFile from '../../common/useUploadFile'
import { Button, ButtonGroup, FileSection, Tags } from '..'
import { validateFileName, getDownloadLink } from '../../common/utils'

import {
  versionName as versionNameCol,
  created as createdCol,
  // sourceFile,
  status as statusCol,
} from '../FileSection/Columns'

const ButtonWrapper = styled.div`
  align-items: center;
  display: flex;
  justify-content: space-evenly;

  button {
    margin: 0 4px 0 4px;
  }
`

const SourceConvertedFiles = ({
  files = [],
  disableUploadButton,
  saveFileVersion,
  refetchQueries,
  isUploading,
  reconvertBookComponent,
  sectionProps: { workflow, type },
  selectedRows,
  setSelectedRows,
  checkboxColumn,
  hideButtonUpload,
  versionName: versionNameBC,
}) => {
  const {
    dispatch,
    getInputProps,
    getRootProps,
    fileList: [fileVersion],
    open,
  } = useUploadFile({
    validationFn: filesuploaded => {
      return validateFileName(filesuploaded, files[0]?.sourceFile.name)
    },
  })

  const [blockLoadPrev, setblockLoadPrev] = useState(false)

  const columns = [
    {
      cellRenderer: () => ({ cellData, rowData }) => {
        return (
          <>
            <ButtonGroup>
              <Link to={getDownloadLink(rowData.sourceFile?.id, 'source')}>
                {cellData}
              </Link>
            </ButtonGroup>

            <Tags
              onChange={selected => {
                // eslint-disable-next-line no-console
                console.log(selected)
              }}
              options={[
                { label: 'main_xml', value: 'main_xml', color: 'green' },
              ]}
            />
          </>
        )
      },
      dataKey: 'name',
      disableSort: true,
      label: 'Source ',
    },

    versionNameCol(versionNameBC),
    statusCol,
    {
      cellRenderer: () => ({ cellData, rowData }) => {
        if (!rowData.convertedFile) return '-'
        const link = `${config['pubsweet-client'].baseUrl}/downloadFileVersion?id=${rowData.convertedFile.id}&category=converted`
        return (
          <ButtonWrapper>
            <div>
              <Link to={link}>{cellData?.name}</Link>
            </div>

            {rowData.id === files[0].id && (
              <div>
                <Button
                  disabled={
                    blockLoadPrev || rowData.status === 'loading-preview'
                  }
                  icon="eye"
                  onClick={() => {
                    reconvertBookComponent()
                    setblockLoadPrev(true)
                  }}
                  size="small"
                  status="primary"
                  title="Load preview"
                />

                <Button
                  disabled
                  icon="share"
                  onClick={() => {
                    // reconvertBookComponent()
                  }}
                  size="small"
                  status="primary"
                  title="Replace converted xml"
                />
              </div>
            )}
          </ButtonWrapper>
        )
      },
      dataKey: 'convertedFile',
      disableSort: true,
      label: 'Converted ',
      width: 800,
    },

    createdCol,
  ]

  return (
    <FileSection
      columns={[checkboxColumn].concat(columns)}
      data={files || []}
      headerRightComponent={[
        hideButtonUpload && (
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
              Upload source file version
            </Button>
          </span>
        ),
      ]}
      isUploading={isUploading}
      removeFn={() =>
        dispatch({
          payload: {
            name: fileVersion.name,
          },
          type: 'remove',
        })
      }
      saveuploadFileFn={() =>
        saveFileVersion({
          dispatch: dispatch({
            payload: {
              name: fileVersion.name,
            },
            type: 'remove',
          }),
          fileVersion,
          refetchQueries,
        })
      }
      selectedRows={selectedRows}
      setSelectedRows={setSelectedRows}
      startExpanded
      title={type}
      uploadingFiles={(fileVersion && [fileVersion]) || []}
    />
  )
}

export default SourceConvertedFiles
