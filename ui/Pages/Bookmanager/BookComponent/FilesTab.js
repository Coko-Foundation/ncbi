/* eslint-disable react/prop-types */
import React, { useContext } from 'react'
import { useMutation } from '@apollo/client'
import { th } from '@pubsweet/ui-toolkit'
import 'react-datepicker/dist/react-datepicker.css'
import styled from 'styled-components'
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
  FixedLoader,
  Dropdown as uiDropdown,
} from '../../../components'
import query from '../graphql'

import {
  validateFileName,
  validateWholeBookSourceFiles,
  onClickAllFilesDownload,
  onClickSelectedFilesDownload,
} from '../../../common/utils'

const Root = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;
  justify-content: space-between;
`

const Wrapper = styled.div`
  display: flex;
  flex-direction: column;
  flex-grow: 1;
  overflow-y: auto;
  padding: ${th('gridUnit')};
`

const Dropdown = styled(uiDropdown)`
  background: white;
`

const Files = ({ values = {}, canUpload }) => {
  const { currentUser } = useContext(CurrentUserContext)
  // Both workflows allow file uploads in the UI, however in the PDF workflow only System admins and the PDF2XML vendor have permission to do this.
  const { isPDF2XMLVendor, isSysAdmin } = currentUser.auth

  const {
    UPLOAD_CONVERT_FILE,
    UPDATETAGFILE,
    GET_BOOK_COMPONENT,
    RECONVERT_FILE,
    GET_BOOK_USERS,
    DELETE_FILE,
    UPLOAD_FILE,
    SUBMIT_BOOK_COMPONENTS,
  } = query

  const {
    sourceFiles,
    convertedFile,
    supplementaryFiles,
    supportFiles,
    images,
    pdf,
    reviewsFiles,
    id,
    bookComponentVersionId,
    status,
    bookId,
    versionName,
    workflow,
    chapterIndependently,
    bookStatus,
  } = values

  const allowPdfXmlVendor =
    workflow === 'pdf' && (isPDF2XMLVendor || isSysAdmin)

  const [uploadBookComponent, { loading: isUploading }] = useMutation(
    UPLOAD_CONVERT_FILE,
  )

  const [
    updateTagFile,
    { loading: loadingTagUpdate, error: updateTagError },
  ] = useMutation(UPDATETAGFILE)

  const saveTagFile = ({ tag, fileId }) => {
    updateTagFile({
      refetchQueries: [
        {
          query: GET_BOOK_COMPONENT,
          variables: { id: bookComponentVersionId },
        },
      ],
      variables: { id: fileId, tag },
    })

    if (updateTagError)
      Notification({
        message: 'Could not update tag   ',
        type: 'danger',
        title: 'Error',
      })
  }

  const [reconvertBookComponent, { loading: reconvertingBc }] = useMutation(
    RECONVERT_FILE,
  )

  const handleReloadPreview = () =>
    reconvertBookComponent({
      refetchQueries: [{ query: GET_BOOK_USERS, variables: { id: bookId } }],
      variables: {
        ids: [id],
      },
    }).catch(res => {
      console.error(res)

      Notification({
        message: 'Could not reload preview',
        type: 'danger',
        title: 'Error',
      })
    })

  const refetchQueriesFileVersion = [
    { query: GET_BOOK_USERS, variables: { id: bookId } },
    { query: GET_BOOK_COMPONENT, variables: { id: bookComponentVersionId } },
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
          ? [{ data: fileVersion }]
          : fileList.map(f => ({ data: f })),
        id: bookId,
        versionName: parseInt(versionName, 10),
        category: 'source',
      },
    })
      .then(() => {
        dispatch()
      })
      .catch(res => {
        console.error(res)

        Notification({
          message: 'Could not upload file ',
          type: 'danger',
          title: 'Error',
        })
      })
  }

  const inReviewConverting = () => {
    if (status === 'in-review') {
      return (
        [('converting', 'loading-preview')].includes(sourceFiles[0].status) ||
        [('converting', 'loading-preview')].includes(convertedFile[0].status)
      )
    }

    return false
  }

  const disableUploadSource =
    [
      'error',
      'converting',
      'failed',
      'loading-preview',
      'publishing',
      'publish-failed',
    ].includes(status) || inReviewConverting()

  const disableUploadConverted =
    [
      'error',
      'submission-errors',
      'converting',
      'tagging',
      'failed',
      'loading-preview',
      'publishing',
      'publish-failed',
    ].includes(status) || inReviewConverting()

  const disableUploadSupplementary =
    [
      'converting',
      'loading-preview',
      'failed',
      'publishing',
      'published',
      'publish-failed',
    ].includes(status) || inReviewConverting()

  const disableUploadImages = disableUploadSupplementary

  const disableUploadSupport =
    [
      'converting',
      'loading-preview',
      'loading-errors',
      'failed',
      'preview',
      'publishing',
      'published',
      'publish-failed',
    ].includes(status) || inReviewConverting()

  const disableUploadPDFs =
    [
      'converting',
      'tagging',
      'loading-preview',
      'failed',
      'publishing',
      'published',
      'publish-failed',
    ].includes(status) || inReviewConverting()

  const disabledSubmit = () => {
    if (sourceFiles.length === 0) {
      return true
    }

    if (status === 'in-review') {
      return sourceFiles[0].status !== 'new-upload'
    }

    if (status === 'tagging') {
      return false
    }

    if (
      status === 'new-upload' &&
      sourceFiles.map(x => x.status).includes('new-upload')
    ) {
      return false
    }

    if (
      sourceFiles.length > 0 &&
      (sourceFiles[0].status === 'new-upload' ||
        sourceFiles[0].status === 'failed')
    ) {
      return false
    }

    const hasOldSource =
      sourceFiles.length > 0 ? sourceFiles[0].status !== 'new-upload' : true

    if (workflow !== 'pdf') {
      return hasOldSource
    }

    return hasOldSource
  }

  const disableReloadPreview = () => {
    if (
      status === 'converting' ||
      (status === 'failed' && convertedFile.length === 0)
    )
      return true

    if (convertedFile.length === 0) {
      return true
    }

    if (
      convertedFile.length > 0 &&
      (convertedFile[0].status === 'new-upload' ||
        convertedFile[0].status === 'failed')
    ) {
      return false
    }

    if (sourceFiles.length > 0 && sourceFiles[0].status === 'new-upload') {
      return true
    }

    if (inReviewConverting()) return true

    return [
      'submision-errors',
      'conversion-errors',
      'error',
      'converting',
      'loading-preview',
      'failed',
      'tagging',
      'publishing',
      'published',
      'new-book',
      'publish-failed',
    ].includes(status)
  }

  // #region  supplementary files
  const [deleteFile, { loading: deletingFile }] = useMutation(DELETE_FILE)

  const [uploadFiles, { loading: isLoadingSup }] = useMutation(UPLOAD_FILE)

  const [uploadConvertedFiles, { loading: isLoadingConv }] = useMutation(
    UPLOAD_CONVERT_FILE,
  )

  const uploadFilesFn = category => ({ fileUpload, dispatch }) => {
    uploadFiles({
      refetchQueries: [
        {
          query: GET_BOOK_COMPONENT,
          variables: { id: bookComponentVersionId },
        },
      ],
      variables: {
        files: fileUpload,
        id,
        category,
      },
    })
      .then(e => {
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

  const uploadConvertedFilesFn = () => ({ fileUpload, dispatch }) => {
    uploadConvertedFiles({
      refetchQueries: [
        {
          query: GET_BOOK_COMPONENT,
          variables: { id: bookComponentVersionId },
        },
      ],
      variables: {
        files: fileUpload,
        id: bookId,
        versionName: parseInt(versionName, 10),
        category: 'converted',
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
    SUBMIT_BOOK_COMPONENTS,
  )

  const submitComponents = () => {
    submitComponentsFn({
      refetchQueries: [
        {
          query: GET_BOOK_COMPONENT,
          variables: { id: bookComponentVersionId },
        },
      ],
      variables: {
        bookComponents: [id],
      },
    }).catch(e => {
      Notification({
        title: 'Error happened while submitting',
        message: e.message,
        type: 'danger',
      })
    })
  }

  const getSourceFileMatch = name => {
    const namearr = name.split('.')
    return workflow === 'xml' ? `${namearr[0]}.bxml` : `${namearr[0]}.xml`
  }

  const validateSourceUpload = filesuploaded => {
    if (chapterIndependently) {
      return validateFileName(filesuploaded, values.metadata.filename)
    }

    return validateWholeBookSourceFiles(filesuploaded, workflow)
  }

  const optionsDownload = selectedRows => {
    return [
      {
        title: 'Download selected',
        value: 1,
        disabled: (selectedRows && selectedRows.length > 0) === false,
        onClick: () => {
          // Call into the API to get the file download
          // just selected rows will be included in ZIP.
          if (selectedRows && selectedRows.length > 0)
            window.location.href = onClickSelectedFilesDownload(
              selectedRows,
              values.id,
            )
        },
      },
      {
        title: 'Download all',
        value: 2,
        disabled: false,
        onClick: () => {
          // Call into the API to get the file download
          // all associated files will be included in ZIP.

          window.location.href = onClickAllFilesDownload(values.id)
        },
      },
    ]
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
                  disableUploadButton={disableUploadSource}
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
                  validateUpload={validateSourceUpload}
                  versionName={versionName}
                />

                <ConvertedFiles
                  canUpload={isSysAdmin}
                  checkboxColumn={checkboxColumn}
                  disableUploadButton={disableUploadConverted}
                  files={convertedFile}
                  isUploading={isLoadingConv}
                  refetchQueries={refetchQueriesFileVersion}
                  saveFileFn={uploadConvertedFilesFn()}
                  sectionProps={sectionProps}
                  selectedRows={selectedRows}
                  setSelectedRows={setSelectedRows}
                  sourceFile={
                    values.metadata.filename &&
                    getSourceFileMatch(values.metadata.filename)
                  }
                  validateFile={chapterIndependently}
                  versionName={versionName}
                />
              </>
              {showBookShelfPdf && (
                <SupplementaryFiles
                  checkboxColumn={checkboxColumn}
                  deleteFileMutation={deleteFile}
                  deletingFile={deletingFile}
                  disableUploadButton={disableUploadPDFs}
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
                deletingFile={deletingFile}
                disableUploadButton={disableUploadSupplementary}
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
                deletingFile={deletingFile}
                disableUploadButton={disableUploadImages}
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
                deletingFile={deletingFile}
                disableUploadButton={disableUploadSupport}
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

            {isLoadingSubmit && <FixedLoader title="Submitting files..." />}
            {reconvertingBc && <FixedLoader title=" Reloading preview..." />}
            {loadingTagUpdate && <FixedLoader title=" Updating tags ..." />}
            {deletingFile && <FixedLoader title=" Deleting file ..." />}
            <ActionBar
              leftComponent={[
                <Button
                  disabled={isLoadingSubmit || disableReloadPreview()}
                  key="book"
                  onClick={handleReloadPreview}
                  primary
                >
                  Reload Preview
                </Button>,
                <Button
                  disabled={
                    !isTagged ||
                    isLoadingSubmit ||
                    reconvertingBc ||
                    disabledSubmit()
                  }
                  key="sumbit"
                  onClick={submitComponents}
                  primary
                >
                  Submit
                </Button>,
              ]}
              rightComponent={[
                <Dropdown
                  dataTestId="files-tab-downloader"
                  direction="up"
                  disabled={
                    chapterIndependently
                      ? ['new-book', 'new-version'].includes(status)
                      : ['new-book', 'new-version'].includes(bookStatus)
                  }
                  icon="download"
                  itemsList={optionsDownload(selectedRows)}
                  key="book"
                  outlined
                  primary
                  status="primary"
                >
                  Download
                </Dropdown>,
              ]}
            />
          </Root>
        )
      }}
    </TableWithToolbar>
  )
}

export default Files
