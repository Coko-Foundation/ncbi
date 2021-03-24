/* eslint-disable no-unused-vars */
/* eslint-disable react/prop-types */
import React, { useState } from 'react'
import { useMutation } from '@apollo/client'
import { getOperationName } from '@apollo/client/utilities'
import { th } from '@pubsweet/ui-toolkit'
import 'react-datepicker/dist/react-datepicker.css'
import styled from 'styled-components'
import { cloneDeep } from 'lodash'
import {
  SourceConvertedFiles,
  SupplementaryFiles,
  Support,
  Images,
  Review,
} from '../../../../components/FilesSections'
import { Notification, Line } from '../../../../components'
import query from '../../graphql'

const Wraper = styled.div`
  flex-direction: column;
  margin-left: ${th('gridUnit')};
  padding: ${th('gridUnit')};
`

const Files = ({ values = {} }) => {
  // eslint-disable-next-line no-restricted-globals
  location.hash = 'files'
  console.log(values)

  const {
    fileVersions = [],
    supplementaryFiles = [],
    reviewsFiles = [],
    id,
    status,
    id: bookId,
    versionName,
    workflow,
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
    status === 'converting' ||
    (fileVersions.length > 0 && fileVersions[0].status === 'converting') ||
    false
  //  //#endregion

  // #region  supplementary files

  const [renameSupplementaryFile] = useMutation(query.RENAME_SUPPLEMENTARY_FILE)

  const [deleteSupplementaryFile] = useMutation(query.DELETE_SUPPLEMENTARY_FILE)

  const uploadSupplementaryFilesFn = ({ fileUpload, dispatch }) => {
    const [uploadSupplementaryFiles] = useMutation(
      query.UPLOAD_SUPPLEMENTARY_FILE,
    )

    uploadSupplementaryFiles({
      update: (store, { data: { uploadSupplementaryFile } }) => {
        const data = cloneDeep(
          store.readQuery({
            query: query.GET_BOOK_COMPONENT,
            variables: {
              id: bookId,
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
            id: bookId,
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

  const uploadReplaceSupplementaryFn = ({ fileUpload, thenFn, cellId }) => {
    const [uploadReplaceSupplementary] = useMutation(
      query.UPLOAD_REPLACE_SUPPLEMENTARY_FILE,
    )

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
              id: bookId,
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
            id: bookId,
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

  const sectionProps = { workflow, type: 'Book' }
  //  //#endregion
  return (
    <Wraper>
      <SourceConvertedFiles
        disableUploadButton={isFileConverting}
        files={fileVersions}
        isUploading={isUploading}
        reconvertBookComponent={() =>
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
      />
      {workflow === 'xml' && (
        <SupplementaryFiles
          deleteFileMutation={deleteSupplementaryFile}
          disableUploadButton={isFileConverting}
          files={supplementaryFiles}
          renameFile={renameSupplementaryFile}
          replaceFileFn={uploadReplaceSupplementaryFn}
          saveFileFn={uploadSupplementaryFilesFn}
          sectionProps={sectionProps}
          title="Publisher PDFs"
        />
      )}
      <SupplementaryFiles
        deleteFileMutation={deleteSupplementaryFile}
        disableUploadButton={isFileConverting}
        files={supplementaryFiles}
        renameFile={renameSupplementaryFile}
        replaceFileFn={uploadReplaceSupplementaryFn}
        saveFileFn={uploadSupplementaryFilesFn}
        sectionProps={sectionProps}
      />

      <Images
        deleteFileMutation={deleteSupplementaryFile}
        disableUploadButton={isFileConverting}
        files={(fileVersions.length > 0 && fileVersions[0]?.images) || []}
        renameFile={renameSupplementaryFile}
        replaceFileFn={uploadReplaceSupplementaryFn}
        saveFileFn={uploadSupplementaryFilesFn}
        sectionProps={sectionProps}
      />
      <Support
        files={(fileVersions.length > 0 && fileVersions[0]?.supportFiles) || []}
        sectionProps={sectionProps}
      />
      <Review
        files={reviewsFiles || []}
        sectionProps={sectionProps}
        workflow={workflow}
      />
    </Wraper>
  )
}

export default Files
