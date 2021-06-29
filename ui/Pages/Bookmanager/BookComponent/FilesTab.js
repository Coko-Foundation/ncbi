/* eslint-disable react/prop-types */
import React, { useContext } from 'react'
import { useMutation } from '@apollo/client'
import { getOperationName } from '@apollo/client/utilities'
import { th } from '@pubsweet/ui-toolkit'
import 'react-datepicker/dist/react-datepicker.css'
import styled from 'styled-components'
import { cloneDeep } from 'lodash'
import config from 'config'
import CurrentUserContext from '../../../../app/userContext'
import { getLatestVersionFiles } from '../../../components/FilesSections/common'
import {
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
  Spinner,
  FixedLoader,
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
  const { currentUser } = useContext(CurrentUserContext)
  // Both workflows allow file uploads in the UI, however in the PDF workflow only System admins and the PDF2XML vendor have permission to do this.
  const { isPDF2XMLVendor, isSysAdmin } = currentUser.auth

  const {
    fileVersions,
    sourceFiles,
    convertedFile,
    supplementaryFiles,
    supportFiles,
    images,
    pdf,
    reviewsFiles,
    id,
    status,
    bookId,
    versionName,
    bookComponentVersionId,
    workflow,
    chapterIndependently,
  } = values

  const allowPdfXmlVendor =
    workflow === 'pdf' && (isPDF2XMLVendor || isSysAdmin)

  const [
    uploadBookComponent,
    { loading: isUploading, error: uploadError },
  ] = useMutation(query.UPLOAD_CONVERT_FILE)

  const [updateTagFile, { error: updateTagError }] = useMutation(
    query.UPDATETAGFILE,
  )

  const saveTagFile = ({ tag, fileId }) => {
    updateTagFile({
      refetchQueries: [getOperationName(query.GET_BOOK_COMPONENT)],
      variables: { id: fileId, tag },
    })

    // eslint-disable-next-line no-unused-expressions
    updateTagError
      ? Notification({
          message: 'Could not update tag   ',
          type: 'danger',
          title: 'Error',
        })
      : null
  }

  const [reconvertBookComponent, { loading: reconvertingBc }] = useMutation(
    query.RECONVERT_FILE,
  )

  const refetchQueriesFileVersion = [
    getOperationName(query.GET_BOOK_USERS),
    getOperationName(query.GET_BOOK_COMPONENT),
  ]
  // #region sourcefiles

  const saveFileVersion = ({
    fileList,
    fileVersion,
    dispatch,
    refetchQueries,
  }) => {
    uploadBookComponent({
      refetchQueries,
      variables: {
        files: fileVersion
          ? [{ fileSize: fileVersion.size, data: fileVersion }]
          : fileList.map(f => ({ fileSize: f.size, data: f })),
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

  const disableUploadConvertedFile = status === 'new-upload' || isFileConverting
  //  //#endregion

  // #region  supplementary files
  const [deleteFile] = useMutation(query.DELETE_FILE)

  const [uploadFiles, { loading: isLoadingSup }] = useMutation(
    query.UPLOAD_FILE,
  )

  const uploadFilesFn = category => ({ fileUpload, dispatch }) => {
    uploadFiles({
      update: (store, { data: { uploadFile } }) => {
        const data = cloneDeep(
          store.readQuery({
            query: query.GET_BOOK_COMPONENT,
            variables: {
              id: bookComponentVersionId,
            },
          }),
        )

        switch (category) {
          case 'converted':
            data.getBookComponent.convertedFile.push(...uploadFile)

            break
          case 'pdf':
            data.getBookComponent.pdf.push(...uploadFile)

            break
          case 'supplement':
            data.getBookComponent.supplementaryFiles.push(...uploadFile)

            break
          case 'image':
            data.getBookComponent.images.push(...uploadFile)

            break
          case 'support':
            data.getBookComponent.supportFiles.push(...uploadFile)

            break
          default:
          // code block
        }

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
        category,
      },
    })
      .then(() => {
        dispatch()
      })
      .catch(e => {
        Notification({
          type: 'danger',
          message: e.message,
          title: 'Error uploading file',
        })
      })
  }

  const areFilesTaged = () => {
    if (workflow === 'xml' && !chapterIndependently) {
      const tagedSource =
        getLatestVersionFiles(sourceFiles).filter(fl => fl.tag === 'main_xml')
          .length > 0

      const tagedPdf =
        pdf.length > 0
          ? getLatestVersionFiles(pdf).filter(fl => fl.tag === 'book_pdf')
              .length > 0
          : true

      return tagedSource && tagedPdf
    }

    return true
  }

  const sectionProps = {
    workflow,
    type:
      workflow !== 'word' && !chapterIndependently ? 'Book' : 'Book Component',
  }

  const showBookShelfPdf = workflow !== 'word'

  const [submitComponentsFn, { loading: isLoadingSubmit }] = useMutation(
    query.SUBMIT_BOOK_COMPONENTS,
  )

  const submitComponents = () => {
    submitComponentsFn({
      refetchQueries: [getOperationName(query.GET_BOOK_COMPONENT)],
      variables: {
        bookComponents: [id],
      },
    }).catch(e => {
      Notification({
        title: 'Error happened while submiting',
        message: e.message,
        type: 'danger',
      })
    })
  }

  const getSourceFileMatch = name => {
    const namearr = name.split('.')
    return `${namearr[0]}.xml`
  }

  const isTagged = areFilesTaged()
  //  //#endregion
  return (
    <TableWithToolbar>
      {({ checkboxColumn, selectedRows, setSelectedRows }) => {
        return (
          <Root>
            <Wrapper>
              <>
                <SourceFiles
                  checkboxColumn={checkboxColumn}
                  disableUploadButton={isFileConverting}
                  files={sourceFiles}
                  hideButtonUpload={canUpload}
                  isUploading={isUploading}
                  refetchQueries={refetchQueriesFileVersion}
                  saveFileVersion={saveFileVersion}
                  sectionProps={sectionProps}
                  selectedRows={selectedRows}
                  setSelectedRows={setSelectedRows}
                  showTags={workflow === 'xml' && !chapterIndependently}
                  updateTagFile={saveTagFile}
                  versionName={versionName}
                />

                <ConvertedFiles
                  canUpload={isSysAdmin}
                  checkboxColumn={checkboxColumn}
                  disableUploadButton={disableUploadConvertedFile}
                  files={convertedFile}
                  isUploading={isLoadingSup}
                  refetchQueries={refetchQueriesFileVersion}
                  saveFileFn={uploadFilesFn('converted')}
                  sectionProps={sectionProps}
                  selectedRows={selectedRows}
                  setSelectedRows={setSelectedRows}
                  sourceFile={
                    sourceFiles.length &&
                    getSourceFileMatch(sourceFiles[0].name)
                  }
                  validateFile={chapterIndependently}
                  versionName={versionName}
                />
              </>

              {showBookShelfPdf && (
                <SupplementaryFiles
                  checkboxColumn={checkboxColumn}
                  deleteFileMutation={deleteFile}
                  disableUploadButton={isFileConverting}
                  files={pdf || []}
                  hideButtonUpload={
                    workflow === 'pdf' ? allowPdfXmlVendor : canUpload
                  }
                  isUploading={isLoadingSup}
                  multipleUpload={!chapterIndependently}
                  saveFileFn={uploadFilesFn('pdf')}
                  sectionProps={sectionProps}
                  selectedRows={selectedRows}
                  setSelectedRows={setSelectedRows}
                  showTags={workflow === 'xml' && !chapterIndependently}
                  title="Bookshelf Display PDFs"
                  updateTagFile={saveTagFile}
                  versionName={versionName}
                />
              )}

              <SupplementaryFiles
                checkboxColumn={checkboxColumn}
                deleteFileMutation={deleteFile}
                disableUploadButton={isFileConverting}
                files={supplementaryFiles}
                hideButtonUpload={canUpload}
                isUploading={isLoadingSup}
                saveFileFn={uploadFilesFn('supplement')}
                sectionProps={sectionProps}
                selectedRows={selectedRows}
                setSelectedRows={setSelectedRows}
                versionName={versionName}
              />

              <Images
                canUpload={canUpload}
                checkboxColumn={checkboxColumn}
                deleteFileMutation={deleteFile}
                disableUploadButton={isFileConverting}
                files={images || []}
                isUploading={isLoadingSup}
                saveFileFn={uploadFilesFn('image')}
                sectionProps={sectionProps}
                selectedRows={selectedRows}
                setSelectedRows={setSelectedRows}
                versionName={versionName}
              />

              <Support
                checkboxColumn={checkboxColumn}
                deleteFileMutation={deleteFile}
                disableUploadButton={isFileConverting}
                files={supportFiles || []}
                hideButtonUpload={workflow === 'pdf' && canUpload}
                isUploading={isLoadingSup}
                saveFileFn={uploadFilesFn('support')}
                sectionProps={sectionProps}
                selectedRows={selectedRows}
                setSelectedRows={setSelectedRows}
                versionName={versionName}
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

            {isLoadingSubmit && (
              <FixedLoader>
                <Spinner />
                Submiting files...
              </FixedLoader>
            )}
            {reconvertingBc && (
              <FixedLoader>
                <Spinner />
                Reloading Preview...
              </FixedLoader>
            )}

            <ActionBar
              leftComponent={[
                <Button
                  disabled={
                    !isTagged ||
                    isLoadingSubmit ||
                    status === 'converting' ||
                    status === 'loading-preview'
                  }
                  key="sumbit"
                  onClick={() => submitComponents()}
                >
                  Submit
                </Button>,
                <Button
                  disabled={status !== 'error'}
                  key="book"
                  onClick={() => {
                    reconvertBookComponent({
                      refetchQueries: [getOperationName(query.GET_BOOK_USERS)],
                      variables: {
                        id,
                      },
                    })
                  }}
                  outlined
                  status="primary"
                >
                  Reaload Preview
                </Button>,
              ]}
              rightComponent={[
                <Button
                  disabled={selectedRows.length === 0}
                  icon="download"
                  key="book"
                  onClick={() => {
                    // TO DO -- this is not working, but there's no api on the backend to download multiple files yet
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
