/* eslint-disable react/prop-types */
import React, { useContext } from 'react'
import { useMutation } from '@apollo/client'
import { th } from '@pubsweet/ui-toolkit'
import 'react-datepicker/dist/react-datepicker.css'
import styled from 'styled-components'
import CurrentUserContext from '../../../../app/userContext'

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

import {
  areFilesTaged,
  disableReloadPreview,
  disabledSubmit,
  disableUploadSource,
  disableUploadConverted,
  disableUploadSupplementary,
  disableUploadImages,
  disableUploadSupport,
  disableUploadPDFs,
} from '../../../common/statusActions'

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

const handleShow = (
  key,
  chapterIndependently,
  conversionWorkflow,
  hasUploadRight,
  isPDF2XMLVendor,
  isSysAdmin,
) => {
  if (!hasUploadRight) return false

  const isWholeBook = !chapterIndependently
  const isPdf = conversionWorkflow === 'pdf'
  const isXml = conversionWorkflow === 'xml'

  const mapper = {
    source: true,
    converted: isSysAdmin,
    supplementary: true,
    bookShelfDisplayPdf: (isPdf && (isPDF2XMLVendor || isSysAdmin)) || isXml,
    images: isWholeBook || isXml || isPdf,
    support: isPdf,
    review: false,

    //  tags for source and  display pdfs
    tags: isXml && isWholeBook,
  }

  if (typeof mapper[key] === 'undefined') {
    console.error(` Requested key ${key} does not exist!`)
  }

  return mapper[key]
}

const Files = ({ values = {}, canUpload: hasUploadRight }) => {
  const {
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
    workflow: conversionWorkflow,
    chapterIndependently,
    bookStatus,
    bookComponentVersionId,
  } = values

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

  const isWord = conversionWorkflow === 'word'
  const isXml = conversionWorkflow === 'xml'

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

  const statusActionObject = { status, sourceFiles, convertedFile }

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

  const sectionProps = {
    workflow: conversionWorkflow,
    type: isWord && !chapterIndependently ? 'Book' : 'Book Component',
  }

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
    return isXml ? `${namearr[0]}.bxml` : `${namearr[0]}.xml`
  }

  const validateSourceUpload = filesuploaded => {
    if (chapterIndependently) {
      return validateFileName(filesuploaded, values.metadata.filename)
    }

    return validateWholeBookSourceFiles(filesuploaded, conversionWorkflow)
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

  const isTagged = areFilesTaged({
    workflow: conversionWorkflow,
    chapterIndependently,
    sourceFiles,
  })
  //  //#endregion

  return (
    <TableWithToolbar>
      {({ checkboxColumn, selectedRows, setSelectedRows }) => {
        return (
          <Root>
            <Wrapper>
              <>
                <SourceFiles
                  canUpload={handleShow(
                    'source',
                    chapterIndependently,
                    conversionWorkflow,
                    hasUploadRight,
                    isPDF2XMLVendor,
                    isSysAdmin,
                  )}
                  checkboxColumn={checkboxColumn}
                  disableUploadButton={disableUploadSource(statusActionObject)}
                  files={sourceFiles}
                  isUploading={isUploading}
                  refetchQueries={refetchQueriesFileVersion}
                  saveFileVersion={saveFileVersion}
                  sectionProps={sectionProps}
                  selectedRows={selectedRows}
                  setSelectedRows={setSelectedRows}
                  showTags={handleShow(
                    'tags',
                    chapterIndependently,
                    conversionWorkflow,
                    hasUploadRight,
                    isPDF2XMLVendor,
                    isSysAdmin,
                  )}
                  updateTagFile={saveTagFile}
                  validateUpload={validateSourceUpload}
                  versionName={versionName}
                />

                <ConvertedFiles
                  canUpload={handleShow(
                    'converted',
                    chapterIndependently,
                    conversionWorkflow,
                    hasUploadRight,
                    isPDF2XMLVendor,
                    isSysAdmin,
                  )}
                  checkboxColumn={checkboxColumn}
                  disableUploadButton={disableUploadConverted(
                    statusActionObject,
                  )}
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
              {!isWord && (
                <SupplementaryFiles
                  canUpload={handleShow(
                    'bookShelfDisplayPdf',
                    chapterIndependently,
                    conversionWorkflow,
                    hasUploadRight,
                    isPDF2XMLVendor,
                    isSysAdmin,
                  )}
                  checkboxColumn={checkboxColumn}
                  deleteFileMutation={deleteFile}
                  deletingFile={deletingFile}
                  disableUploadButton={disableUploadPDFs(statusActionObject)}
                  files={pdf || []}
                  isUploading={isLoadingSup}
                  multipleUpload={!chapterIndependently}
                  saveFileFn={uploadFilesFn('pdf')}
                  sectionProps={sectionProps}
                  selectedRows={selectedRows}
                  setSelectedRows={setSelectedRows}
                  showTags={handleShow(
                    'tags',
                    chapterIndependently,
                    conversionWorkflow,
                    hasUploadRight,
                    isPDF2XMLVendor,
                    isSysAdmin,
                  )}
                  title="Bookshelf Display PDFs"
                  updateTagFile={saveTagFile}
                  versionName={versionName}
                />
              )}
              <SupplementaryFiles
                canUpload={handleShow(
                  'supplementary',
                  chapterIndependently,
                  conversionWorkflow,
                  hasUploadRight,
                  isPDF2XMLVendor,
                  isSysAdmin,
                )}
                checkboxColumn={checkboxColumn}
                deleteFileMutation={deleteFile}
                deletingFile={deletingFile}
                disableUploadButton={disableUploadSupplementary(
                  statusActionObject,
                )}
                files={supplementaryFiles}
                isUploading={isLoadingSup}
                saveFileFn={uploadFilesFn('supplement')}
                sectionProps={sectionProps}
                selectedRows={selectedRows}
                setSelectedRows={setSelectedRows}
                versionName={versionName}
              />
              <Images
                canUpload={handleShow(
                  'images',
                  chapterIndependently,
                  conversionWorkflow,
                  hasUploadRight,
                  isPDF2XMLVendor,
                  isSysAdmin,
                )}
                checkboxColumn={checkboxColumn}
                deleteFileMutation={deleteFile}
                deletingFile={deletingFile}
                disableUploadButton={disableUploadImages(statusActionObject)}
                files={images || []}
                isUploading={isLoadingSup}
                saveFileFn={uploadFilesFn('image')}
                sectionProps={sectionProps}
                selectedRows={selectedRows}
                setSelectedRows={setSelectedRows}
                versionName={versionName}
              />
              <Support
                canUpload={handleShow(
                  'support',
                  chapterIndependently,
                  conversionWorkflow,
                  hasUploadRight,
                  isPDF2XMLVendor,
                  isSysAdmin,
                )}
                checkboxColumn={checkboxColumn}
                deleteFileMutation={deleteFile}
                deletingFile={deletingFile}
                disableUploadButton={disableUploadSupport(statusActionObject)}
                files={supportFiles || []}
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
                workflow={conversionWorkflow}
              />
            </Wrapper>

            {isLoadingSubmit && <FixedLoader title="Submitting files..." />}
            {reconvertingBc && <FixedLoader title=" Reloading preview..." />}
            {loadingTagUpdate && <FixedLoader title=" Updating tags ..." />}
            {deletingFile && <FixedLoader title=" Deleting file ..." />}
            <ActionBar
              leftComponent={[
                <Button
                  disabled={
                    isLoadingSubmit ||
                    reconvertingBc ||
                    disableReloadPreview(statusActionObject)
                  }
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
                    disabledSubmit(statusActionObject)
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
