/* eslint-disable no-param-reassign */
/* eslint-disable jsx-a11y/anchor-is-valid */
/* eslint-disable no-debugger */
/* eslint-disable sort-keys */
/* eslint-disable jsx-a11y/label-has-for */
/* eslint-disable no-unused-expressions */
/* eslint-disable react/prop-types */
import React from 'react'
import cloneDeep from 'lodash/cloneDeep'
import pick from 'lodash/pick'

import { useMutation } from '@apollo/react-hooks'
import { Accordion, Button } from '@pubsweet/ui'
import { th, lighten } from '@pubsweet/ui-toolkit'
import 'react-datepicker/dist/react-datepicker.css'
import styled from 'styled-components'
import SourceConvertedFiles from './bookComponentFiles/sourceConvertedFiles'
import SupportFiles from './bookComponentFiles/supportFiles'
import ImageFiles from './bookComponentFiles/imageFiles'
import { ProgressBar } from './../../../components'
import useUploadFile from './../../../common/useUploadFile'
import query from '../graphql'

const Line = styled.div`
  height: 1px;
  border: 1px solid ${lighten('colorPrimary', 0.8)};
  margin: ${th('gridUnit')} 0 ${th('gridUnit')};
`
const FileUpload = styled.span`
  margin: ${th('gridUnit')};
  border: 1px solid #eee;
  padding: calc(${th('gridUnit')}*2);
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

const OutlineButton = styled(Button)`
  color: ${th('colorPrimary')};
  border: ${th('borderWidth')} ${th('borderStyle')} ${th('colorPrimary')};
  border-radius: ${th('borderRadius')};

  background: white;
  margin: 10px;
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

const Wraper = styled.div`
  flex-direction: column;
  padding: ${th('gridUnit')};
  margin-left: ${th('gridUnit')};
`
const AccordionWraper = styled.div`
  display: block;
  flex-direction: column;
`

const Files = ({ values = {} }) => {
  const [uploadBookComponentVersion] = useMutation(query.UPLOAD_FILE_VERSION)

  const {
    dispatch,
    getInputProps,
    getRootProps,
    fileList: [fileVersion],
    currentFile: currentStatus,
  } = useUploadFile()

  const saveFileVersion = () => {
    uploadBookComponentVersion({
      update: (store, { data: { uploadFileVersion } }) => {
        // Read the data from our cache for this query.
        // eslint-disable-next-line no-shadow
        const data = cloneDeep(
          store.readQuery({
            query: query.GET_BOOK_COMPONENT,
            variables: {
              id: values.bookComponentVersionId,
            },
          }),
        )

        data.getBookComponent = Object.assign(
          data.getBookComponent,
          pick(uploadFileVersion, ['title', 'metadata', 'abstract']),
        )

        data.getBookComponent.fileVersions = [uploadFileVersion].concat(
          data.getBookComponent.fileVersions,
        )
        // Write our data back to the cache.
        store.writeQuery({
          data,
          query: query.GET_BOOK_COMPONENT,
          variables: {
            id: values.id,
          },
        })
        dispatch({
          type: 'reset',
        })
        // update Book Component
        // const dataUpdate = store.readQuery({
        //   query: query.GET_BOOK_USERS,
        //   variables: {
        //     id: values.bookId,
        //     input: {
        //       skip: 0,
        //       sort: { direction: 'asc', field: ['username'] },
        //       take: 10,
        //     },
        //   },
        // })

        // dataUpdate.getBook.divisions = dataUpdate.getBook.divisions.map(div => {
        //   div.bookComponents = div.bookComponents.map(bc => {
        //     if (bc.id === uploadFileVersion.bookComponentId) {
        //       bc = Object.assign(
        //         {},
        //         { ...bc },
        //         {
        //           title: uploadFileVersion.title,
        //           abstract: uploadFileVersion.abstract,
        //           metadata: uploadFileVersion.metadata,
        //         },
        //       )
        //     }
        //     return bc
        //   })
        //   return div
        // })

        // const updatedBook = Object.assign({}, dataUpdate.getBook)
        // store.writeQuery({
        //   data: {
        //     getBook: updatedBook,
        //   },
        //   query: query.GET_BOOK_USERS,
        //   variables: {
        //     id: values.bookId,
        //     input: {
        //       skip: 0,
        //       sort: { direction: 'asc', field: ['username'] },
        //       take: 10,
        //     },
        //   },
        // })
      },
      variables: {
        file: Object.assign({
          fileSize: fileVersion.size,
          data: fileVersion,
        }),
        id: values.bookComponentVersionId,
      },
    })
  }

  let disableUploadButton = values?.publishedDate
  disableUploadButton =
    disableUploadButton ||
    (fileVersion?.name &&
      values?.fileVersions[0]?.sourceFile?.name &&
      fileVersion?.name !== values?.fileVersions[0]?.sourceFile?.name)
  return (
    <Wraper>
      <Accordion label="Book Component" startExpanded>
        <AccordionWraper>
          <span
            {...getRootProps({
              className: 'dropzone',
              accept:
                '.doc,.docx,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document',
              multiple: false,
            })}
          >
            <input {...getInputProps({ multiple: false })} />
            <NewButton disabled={disableUploadButton} primary>
              Upload file version
            </NewButton>
          </span>
          {fileVersion?.name && (
            <FileUpload>
              {currentStatus.percentage ? (
                <ProgressBar
                  circleOneStroke="#d9edfe"
                  circleTwoStroke="#0B65CB"
                  progress={fileVersion.percentage}
                  size={30}
                  strokeWidth={8}
                />
              ) : null}

              {fileVersion.name}
              <OutlineButton
                disabled={disableUploadButton}
                onClick={() => saveFileVersion()}
                primary
              >
                Save
              </OutlineButton>
              <OutlineButton
                onClick={() => {
                  dispatch({
                    payload: {
                      name: fileVersion.name,
                    },
                    type: 'remove',
                  })
                }}
                primary
              >
                Remove
              </OutlineButton>
            </FileUpload>
          )}
          <SourceConvertedFiles files={values.fileVersions} />
        </AccordionWraper>
      </Accordion>
      <Line />
      <Accordion label="Supplementary" />
      <Line />
      <Accordion label="Images">
        <ImageFiles files={values?.fileVersions || []} />
      </Accordion>
      <Line />
      <Accordion label="Support">
        <SupportFiles files={values?.fileVersions || []} />
      </Accordion>
    </Wraper>
  )
}
export default Files
