/* eslint-disable react/prop-types */
import React from 'react'
import { useMutation } from '@apollo/client'
import { getOperationName } from '@apollo/client/utilities'
import { th } from '@pubsweet/ui-toolkit'
import 'react-datepicker/dist/react-datepicker.css'
import styled from 'styled-components'
import { cloneDeep } from 'lodash'
import config from 'config'

import {
  SourceConvertedFiles,
  SourceFiles,
  ConvertedFiles,
  SupplementaryFiles,
  Support,
  Images,
  Review,
} from '../../../components/FilesSections'
import {
  Notification,
  TableWithToolbar,
  ActionBar,
  Button,
} from '../../../components'
import query from '../graphql'

const Root = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;
  justify-content: space-between;
`

const Wrapper = styled.div`
  display: flex;
  flex-direction: column;
  margin-left: ${th('gridUnit')};
  padding: ${th('gridUnit')};
`

const Files = ({ values = {}, canUpload }) => {
  // eslint-disable-next-line no-restricted-globals
  location.hash = 'files'

  const {
    fileVersions,
    supplementaryFiles,
    reviewsFiles,
    id,
    status,
    bookId,
    versionName,
    bookComponentVersionId,
    workflow,
    chapterIndependently,
  } = values

  const [
    uploadBookComponent,
    { loading: isUploading, error: uploadError },
  ] = useMutation(query.UPLOAD_CONVERT_FILE)

  const [reconvertBookComponent] = useMutation(query.RECONVERT_FILE)

  const refetchQueriesFileVersion = [
    getOperationName(query.GET_BOOK_USERS),
    getOperationName(query.GET_BOOK_COMPONENT),
  ]
  // #region sourcefiles

  const saveFileVersion = ({ fileVersion, dispatch, refetchQueries }) => {
    uploadBookComponent({
      refetchQueries,
      variables: {
        files: [{ fileSize: fileVersion.size, data: fileVersion }],
        id: bookId,
        versionName: parseInt(versionName, 10),
      },
    }).then(() => {
      dispatch()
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
    status === 'loading-preview' ||
    status === 'converting' ||
    (fileVersions.length > 0 && fileVersions[0].status === 'loading-preview') ||
    false

  //  //#endregion

  // #region  supplementary files

  const [renameSupplementaryFile] = useMutation(query.RENAME_SUPPLEMENTARY_FILE)

  const [deleteSupplementaryFile] = useMutation(query.DELETE_SUPPLEMENTARY_FILE)

  const [uploadSupplementaryFiles] = useMutation(
    query.UPLOAD_SUPPLEMENTARY_FILE,
  )

  const uploadSupplementaryFilesFn = ({ fileUpload, dispatch }) => {
    uploadSupplementaryFiles({
      update: (store, { data: { uploadSupplementaryFile } }) => {
        const data = cloneDeep(
          store.readQuery({
            query: query.GET_BOOK_COMPONENT,
            variables: {
              id: bookComponentVersionId,
            },
          }),
        )

        data.getBookComponent.supplementaryFiles.push(
          ...uploadSupplementaryFile,
        )

        store.writeQuery({
          data,
          query: query.GET_BOOK_COMPONENT,
          variables: {
            id: bookComponentVersionId,
          },
        })
      },
      variables: {
        files: fileUpload,
        id,
      },
    }).then(() => {
      dispatch()
    })
  }

  const [uploadReplaceSupplementary] = useMutation(
    query.UPLOAD_REPLACE_SUPPLEMENTARY_FILE,
  )

  const uploadReplaceSupplementaryFn = ({ fileUpload, thenFn, cellId }) => {
    uploadReplaceSupplementary({
      update: (store, { data: { uploadReplaceSupplementaryFile } }) => {
        // todo: after backend is fixed check this
        // eslint-disable-next-line no-console
        console.log(
          'uploadReplaceSupplementary',
          uploadReplaceSupplementaryFile,
        )

        const data = cloneDeep(
          store.readQuery({
            query: query.GET_BOOK_COMPONENT,
            variables: {
              id: bookComponentVersionId,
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
            id: bookComponentVersionId,
          },
        })
      },
      variables: {
        file: fileUpload[0],
        id: cellId,
      },
    })
      .then(() => {
        thenFn()
      })
      .catch(() => {
        thenFn()
      })
  }

  const sectionProps = {
    workflow,
    type:
      workflow !== 'word' && !chapterIndependently ? 'Book' : 'Book Component',
  }

  const showBookShelfPdf = workflow !== 'word'
  const [submitComponentsFn] = useMutation(query.SUBMIT_BOOK_COMPONENTS)

  const submitComponents = () => {
    submitComponentsFn({
      variables: {
        bookComponents: [id],
      },
    })
  }

  //  //#endregion
  return (
    <TableWithToolbar>
      {({ checkboxColumn, selectedRows, setSelectedRows }) => {
        return (
          <Root>
            <Wrapper>
              {chapterIndependently ? (
                <SourceConvertedFiles
                  checkboxColumn={checkboxColumn}
                  disableUploadButton={isFileConverting}
                  files={fileVersions}
                  hideButtonUpload={canUpload}
                  isUploading={isUploading}
                  reconvertBookComponent={async () =>
                    reconvertBookComponent({
                      refetchQueries: [getOperationName(query.GET_BOOK_USERS)],
                      variables: {
                        id,
                      },
                    })
                  }
                  refetchQueries={refetchQueriesFileVersion}
                  saveFileVersion={saveFileVersion}
                  sectionProps={sectionProps}
                  selectedRows={selectedRows}
                  setSelectedRows={setSelectedRows}
                />
              ) : (
                <>
                  <SourceFiles
                    checkboxColumn={checkboxColumn}
                    disableUploadButton={isFileConverting}
                    files={fileVersions}
                    hideButtonUpload={canUpload}
                    isUploading={isUploading}
                    refetchQueries={refetchQueriesFileVersion}
                    saveFileVersion={saveFileVersion}
                    sectionProps={sectionProps}
                    selectedRows={selectedRows}
                    setSelectedRows={setSelectedRows}
                  />
                  <ConvertedFiles
                    checkboxColumn={checkboxColumn}
                    disableUploadButton={isFileConverting}
                    files={fileVersions}
                    hideButtonUpload={canUpload}
                    isUploading={isUploading}
                    reconvertBookComponent={async () =>
                      reconvertBookComponent({
                        refetchQueries: [
                          getOperationName(query.GET_BOOK_USERS),
                        ],
                        variables: {
                          id,
                        },
                      })
                    }
                    refetchQueries={refetchQueriesFileVersion}
                    saveFileVersion={saveFileVersion}
                    sectionProps={sectionProps}
                    selectedRows={selectedRows}
                    setSelectedRows={setSelectedRows}
                  />
                </>
              )}

              {showBookShelfPdf && (
                <SupplementaryFiles
                  checkboxColumn={checkboxColumn}
                  deleteFileMutation={deleteSupplementaryFile}
                  disableUploadButton={isFileConverting}
                  files={values?.fileVersions[0]?.pdf || []}
                  hideButtonUpload={canUpload}
                  multipleUpload={!chapterIndependently}
                  renameFile={renameSupplementaryFile}
                  replaceFileFn={uploadReplaceSupplementaryFn}
                  saveFileFn={uploadSupplementaryFilesFn}
                  sectionProps={sectionProps}
                  selectedRows={selectedRows}
                  setSelectedRows={setSelectedRows}
                  title="Bookshelf Display PDFs"
                />
              )}
              <SupplementaryFiles
                checkboxColumn={checkboxColumn}
                deleteFileMutation={deleteSupplementaryFile}
                disableUploadButton={isFileConverting}
                files={supplementaryFiles}
                hideButtonUpload={canUpload}
                renameFile={renameSupplementaryFile}
                replaceFileFn={uploadReplaceSupplementaryFn}
                saveFileFn={uploadSupplementaryFilesFn}
                sectionProps={sectionProps}
                selectedRows={selectedRows}
                setSelectedRows={setSelectedRows}
              />

              <Images
                checkboxColumn={checkboxColumn}
                deleteFileMutation={deleteSupplementaryFile}
                disableUploadButton={isFileConverting}
                files={values?.fileVersions[0]?.images || []}
                hideButtonUpload={canUpload}
                renameFile={renameSupplementaryFile}
                replaceFileFn={uploadReplaceSupplementaryFn}
                saveFileFn={uploadSupplementaryFilesFn}
                sectionProps={sectionProps}
                selectedRows={selectedRows}
                setSelectedRows={setSelectedRows}
              />
              <Support
                checkboxColumn={checkboxColumn}
                files={values?.fileVersions[0]?.supportFiles || []}
                hideButtonUpload={workflow === 'pdf' && canUpload}
                sectionProps={sectionProps}
                selectedRows={selectedRows}
                setSelectedRows={setSelectedRows}
              />
              <Review
                checkboxColumn={checkboxColumn}
                files={reviewsFiles || []}
                sectionProps={sectionProps}
                selectedRows={selectedRows}
                setSelectedRows={setSelectedRows}
                workflow={workflow}
              />
            </Wrapper>
            <ActionBar
              leftComponent={[
                <Button
                  key="sumbit"
                  onClick={() => submitComponents()}
                  outlined
                  status="primary"
                >
                  Submit
                </Button>,
                <Button
                  icon="download"
                  key="book"
                  onClick={() => {
                    selectedRows.map(
                      row =>
                        (window.location.href = `${config['pubsweet-client'].baseUrl}/downloadFileVersion?id=${row} `),
                    )
                  }}
                  outlined
                  status="primary"
                >
                  Download
                </Button>,
              ]}
            />
          </Root>
        )
      }}
    </TableWithToolbar>
  )
}

export default Files
