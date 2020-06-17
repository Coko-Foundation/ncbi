/* eslint-disable sort-keys */
/* eslint-disable jsx-a11y/label-has-for */
/* eslint-disable no-unused-expressions */
/* eslint-disable react/prop-types */
import React, { useState } from 'react'
import { Formik } from 'formik'
// import cloneDeep from 'lodash/cloneDeep'
import { useMutation, useSubscription } from '@apollo/react-hooks'
import { Accordion, Button } from '@pubsweet/ui'
import { th, lighten } from '@pubsweet/ui-toolkit'
import 'react-datepicker/dist/react-datepicker.css'
import styled from 'styled-components'
import { TableLocalData } from './../../../components/Datatable'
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

const Files = ({ values, bookId }) => {
  const columns = [
    {
      cellRenderer: () => ({ cellData }) => (
        <a
          download
          href="https://www.ncbi.nlm.nih.gov/books/NBK5330/?report=printable"
        >
          {cellData}
        </a>
      ),
      dataKey: 'sourceFile',
      disableSort: true,
      label: 'Source ',
    },
    {
      dataKey: 'convertedFile',
      disableSort: true,
      label: 'Converted ',
    },
    {
      cellRenderer: () => ({ cellData }) => {
        // const mom = moment(cellData)
        return <>Upladed {cellData} by Admin</>
      },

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
      cellRenderer: () => ({ cellData }) => <>Preview</>,
      dataKey: 'status',
      disableSort: true,
      width: 450,
      label: 'Status',
    },
  ]
  const inputReference = React.createRef()
  const [fileVersion, setFileVersion] = useState({})
  // console.log('Book Component Save', bookId, values)
  const [uploadBookComponentVersion, { error }] = useMutation(
    query.UPLOAD_FILE_VERSION,
  )
  // const { data } = useSubscription(query.UPLOAD_PROGRESS)
  const fileUploadAction = () => {
    inputReference.current.click()
  }
  const saveFileVersion = () => {
    console.log(fileVersion)
    uploadBookComponentVersion({
      // update: (store, { data: { uploadConvertFiles } }) => {},
      variables: {
        file: Object.assign({
          fileSize: fileVersion.size,
          data: fileVersion,
        }),
        id: values.id,
      },
    })
  }

  const fileUploadInputChange = e => {
    setFileVersion(
      Object.assign(e.target.files[0], { progress: 0, status: null }),
    )
  }

  return (
    <Wraper>
      <Accordion label="Book Component" startExpanded>
        <AccordionWraper>
          <Formik
            initialValues={values}
            onSubmit={async values => {
              uploadBookComponentVersion({
                update: (store, { data: { uploadConvertFiles } }) => {},
                variables: {
                  files: {
                    data: fileVersion,
                    fileSize: fileVersion.size,
                  },
                  id: values.id,
                },
              })
              // const notification = {
              //   message: error
              //     ? s('notifications.errorUpdateMetadata')
              //     : s('notifications.succesUpdateMetadata'),
              //   type: error ? 'danger' : 'success',
              // }
              // Notification(notification)
            }}
          >
            {props => (
              <>
                <Button onClick={fileUploadAction} primary size="small">
                  Upload file version
                </Button>
                {fileVersion && fileVersion.name ? (
                  <FileUpload>
                    {fileVersion.name}
                    <OutlineButton primary onClick={() => saveFileVersion()}>
                      Save
                    </OutlineButton>
                    <OutlineButton onClick={() => setFileVersion({})} primary>
                      Remove
                    </OutlineButton>
                  </FileUpload>
                ) : (
                  ''
                )}
                <input
                  onChange={fileUploadInputChange}
                  ref={inputReference}
                  style={{ opacity: 0 }}
                  type="file"
                />
              </>
            )}
          </Formik>
          {values ? (
            <TableLocalData
              columns={columns}
              dataTable={values && values.files}
              headerHeight="50"
              key="book-component-files"
              noDataMessage="No files available"
              rowHeight="50"
            />
          ) : null}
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
