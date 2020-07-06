/* eslint-disable no-param-reassign */
/* eslint-disable jsx-a11y/anchor-is-valid */
/* eslint-disable no-debugger */
/* eslint-disable sort-keys */
/* eslint-disable jsx-a11y/label-has-for */
/* eslint-disable no-unused-expressions */
/* eslint-disable react/prop-types */
import config from 'config'
import React, { useState, useContext } from 'react'
import { Formik } from 'formik'
import cloneDeep from 'lodash/cloneDeep'
import moment from 'moment'
import { useMutation, useSubscription } from '@apollo/react-hooks'
import { Accordion, Button, Link } from '@pubsweet/ui'
import { th, lighten } from '@pubsweet/ui-toolkit'
import 'react-datepicker/dist/react-datepicker.css'
import styled from 'styled-components'
import { ProgressBar } from './../../../components'
import { TableLocalData } from './../../../components/Datatable'
import ConstantsContext from '../../../../../client/app/constantsContext'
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
const StyledTableLocalData = styled(TableLocalData)`
  .ReactVirtualized__Table__rowColumn {
    color: #eee !important;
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
  display: flex;
  flex-direction: column;
  padding: ${th('gridUnit')};
  margin-left: ${th('gridUnit')};
`
const AccordionWraper = styled.div`
  display: block;
  flex-direction: column;
`

const Files = ({ values }) => {
  const { s } = useContext(ConstantsContext)

  const columns = [
    {
      cellRenderer: () => ({ cellData, rowData }) => (
        <Link download href="#">
          {cellData}
        </Link>
      ),
      dataKey: 'sourceFile',
      disableSort: true,
      label: 'Source ',
    },
    {
      cellRenderer: () => ({ cellData, rowData }) => (
        <Link download>{cellData}</Link>
      ),
      dataKey: 'convertedFile',
      disableSort: true,
      label: 'Converted ',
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
    },

    {
      cellRenderer: () => ({ cellData }) => <>V{cellData}</>,
      dataKey: 'versionName',
      disableSort: true,
      label: 'File Version',
      width: 350,
    },
    {
      cellRenderer: () => ({ cellData }) => (
        <>{s(`bookComponent.status.${cellData}`)}</>
      ),
      dataKey: 'status',
      disableSort: true,
      width: 450,
      label: 'Status',
    },
  ]
  const inputReference = React.createRef()
  const [fileVersion, setFileVersion] = useState({})
  const [uploadBookComponentVersion] = useMutation(query.UPLOAD_FILE_VERSION)
  const { data } = useSubscription(query.UPLOAD_PROGRESS)
  const fileUploadAction = () => {
    inputReference.current.click()
  }
  const saveFileVersion = () => {
    uploadBookComponentVersion({
      update: (store, { data: { uploadFileVersion } }) => {
        // Read the data from our cache for this query.
        // eslint-disable-next-line no-shadow
        const data = cloneDeep(
          store.readQuery({
            query: query.GET_BOOK_COMPONENT,
            variables: {
              id: values.id,
            },
          }),
        )

        data.getBookComponent.files = [uploadFileVersion].concat(
          data.getBookComponent.files,
        )
        // Write our data back to the cache.
        store.writeQuery({
          data,
          query: query.GET_BOOK_COMPONENT,
          variables: {
            id: values.id,
          },
        })
        setFileVersion({})
        // update Book Component
        const dataUpdate = store.readQuery({
          query: query.GET_BOOK_USERS,
          variables: {
            id: values.bookId,
            input: {
              skip: 0,
              sort: { direction: 'asc', field: ['username'] },
              take: 10,
            },
          },
        })

        dataUpdate.getBook.divisions = dataUpdate.getBook.divisions.map(div => {
          div.bookComponents = div.bookComponents.map(bc => {
            if (bc.id === uploadFileVersion.bookComponentId) {
              bc = Object.assign(
                {},
                { ...bc },
                {
                  title: uploadFileVersion.title,
                  abstract: uploadFileVersion.abstract,
                  metadata: uploadFileVersion.metadata,
                },
              )
            }
            return bc
          })
          return div
        })

        const updatedBook = Object.assign({}, dataUpdate.getBook)
        store.writeQuery({
          data: {
            getBook: updatedBook,
          },
          query: query.GET_BOOK_USERS,
          variables: {
            id: values.bookId,
            input: {
              skip: 0,
              sort: { direction: 'asc', field: ['username'] },
              take: 10,
            },
          },
        })
      },
      variables: {
        file: Object.assign({
          fileSize: fileVersion.size,
          data: fileVersion,
        }),
        id: values.id,
      },
    })
  }
  const currentStatus = !data ? false : data.uploadConvertFileProgress

  const fileUploadInputChange = e => {
    setFileVersion(
      Object.assign(e.target.files[0], {
        progress: 0,
        percentage: 0,
        status: null,
      }),
    )
    Object.assign(currentStatus, { percentage: 0, progress: 0 })
  }
  return (
    <Wraper>
      <Accordion label="Book Component" startExpanded>
        <AccordionWraper>
          <Formik initialValues={values}>
            {props => (
              <>
                <Button onClick={fileUploadAction} primary size="small">
                  Upload file version
                </Button>
                {fileVersion && fileVersion.name && (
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
                    <OutlineButton onClick={() => saveFileVersion()} primary>
                      Save
                    </OutlineButton>
                    <OutlineButton
                      onClick={() => {
                        setFileVersion({})
                        Object.assign(currentStatus, {
                          percentage: 0,
                          progress: 0,
                        })
                      }}
                      primary
                    >
                      Remove
                    </OutlineButton>
                  </FileUpload>
                )}
                <input
                  accept=".doc,.docx,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                  key={fileVersion.name}
                  onChange={fileUploadInputChange}
                  ref={inputReference}
                  style={{ opacity: 0 }}
                  type="file"
                />
              </>
            )}
          </Formik>

          <StyledTableLocalData
            columns={columns}
            dataTable={(values && values.files) || []}
            headerHeight="50"
            highlightFirstRow
            key="book-component-files"
            noDataMessage="No files available"
            onRowClick={props => {
              const rowData = values.files[props.index]
              if (props.columnField === 'sourceFile') {
                const link = `${config['pubsweet-client'].baseUrl}/downloadFileVersion?id=${rowData.sourceFileId}&category=source`
                window.open(link)
              } else if (props.columnField === 'convertedFile') {
                const link = `${config['pubsweet-client'].baseUrl}/downloadFileVersion?id=${rowData.convertedFileId}&category=converted`
                window.location.href = link
              }
            }}
            rowHeight="40"
          />
        </AccordionWraper>
      </Accordion>
      <Line />
      <Accordion label="Supplementary" />
      <Line />
      <Accordion label="Images" />
    </Wraper>
  )
}
export default Files
