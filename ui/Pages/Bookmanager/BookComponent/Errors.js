/* eslint-disable no-restricted-globals */
/* eslint-disable no-shadow */
/* eslint-disable no-param-reassign */
/* eslint-disable no-unused-vars */
/* eslint-disable sort-keys */
/* eslint-disable jsx-a11y/label-has-for */
/* eslint-disable no-unused-expressions */
/* eslint-disable react/prop-types */
import React, { useContext, useState, useEffect } from 'react'
import { Button, Icon } from '@pubsweet/ui'
import { useQuery } from '@apollo/client'
import DatePicker from 'react-datepicker'
import _ from 'lodash'
import 'react-datepicker/dist/react-datepicker.css'
import { th } from '@pubsweet/ui-toolkit'
import moment from 'moment'
import styled from 'styled-components'
import query from '../graphql'
import {
  ActionBar,
  WarningIcon,
  QueryIcon,
  ErrorIcon,
  Status,
} from '../../../components'
import ConstantsContext from '../../../../app/constantsContext'
import { TableLocalData } from '../../../components/Datatable'
import ErrorsHelp from './ErrorsHelp'

const Wraper = styled.div`
  display: flex;
  flex-direction: column;
  margin-bottom: 100px;
  padding: ${th('gridUnit')};
  width: 100%;
`

const TextWrapper = styled.div`
  background: #eee;
  margin-bottom: ${th('gridUnit')};
  padding: ${th('gridUnit')};
`

const ShowMore = styled.div`
  border-bottom: 1px solid ${th('colorPrimary')};
  display: flex;
  line-height: 0.1em;
  margin: 10px 0 20px;
  position: relative;
  width: 100%;

  button {
    bottom: -17px;
    padding: 0 10px;
    position: absolute;
  }
`

const ErrorHeader = styled.div`
  font-size: 12pt;
  font-weight: 600;
  margin-top: ${th('gridUnit')};
`

const Severities = styled.ul`
  font-size: 12pt;
  list-style: disc;
  margin: 0;
`

const Errors = ({ book, values }) => {
  location.hash = 'errors'
  const [showHistory, setShowHistory] = useState(false)
  const [showHistoryData, setShowHistoryData] = useState(false)
  const { s } = useContext(ConstantsContext)

  const { data } = useQuery(query.GET_BOOK_COMPONENT_ERRORS, {
    variables: {
      bookComponentVersionId: values?.fileVersions[0]?.id,
      showHistory,
    },
  })

  let groupedErrors = []
  useEffect(() => {
    groupedErrors = _.groupBy(data?.getErrors, item => {
      return values?.fileVersions?.find(
        version => version.id === item.bookComponentVersionId,
      ).versionName
    })
    setShowHistoryData(showHistory && groupedErrors != null)
  }, [data])

  const getTablesWithErrors = () => {
    const fileVersions = values?.fileVersions
    groupedErrors = _.groupBy(data?.getErrors, item => {
      return fileVersions?.find(
        version => version.id === item.bookComponentVersionId,
      ).versionName
    })

    const tables = []
    Object.entries(groupedErrors).forEach(version => {
      const [versionName, errors] = version

      const versionDate = fileVersions?.find(
        item => item.id === errors[0].bookComponentVersionId,
      ).updated

      tables.push(
        <>
          <strong>
            {`Errors in  ${
              fileVersions[0]?.sourceFile.name
            }(V${versionName}) on ${moment(versionDate).format(
              'YYYY-MM-DD hh:mm:ss',
            )}`}
          </strong>
          <TableLocalData
            columns={columns}
            dataTable={errors || []}
            headerHeight="50"
            key={`book-component-errors-${versionName}`}
            noDataMessage="No errors available"
          />
        </>,
      )
    })

    return tables
  }

  const columns = [
    {
      dataKey: 'noticeTypeName',
      disableSort: false,
      label: 'Name ',
      width: 550,
    },
    {
      cellRenderer: () => () => <>-</>,
      disableSort: true,
      label: 'Category',
      width: 550,
    },
    {
      cellRenderer: () => ({ cellData }) => (
        <Status status={cellData.toLowerCase()} />
      ),
      dataKey: 'severity',
      disableSort: true,
      label: 'Severity ',
      width: 550,
    },

    {
      dataKey: 'assignee',
      cellRenderer: () => ({ cellData }) =>
        cellData.charAt(0).toUpperCase() + cellData.slice(1),
      disableSort: true,
      label: 'Assignee',
      width: 450,
    },
    {
      cellRenderer: () => ({ cellData }) => <span>{cellData}</span>,
      dynamicHeight: true,
      dataKey: 'message',
      disableSort: true,
      label: 'Message ',
    },
  ]

  return (
    <>
      <Wraper>
        <TextWrapper>
          Bookshelf errors are automatically reported to NCBI to resolve. View
          the{' '}
          <a href=" https://preview.ncbi.nlm.nih.gov/books/NBK310885">
            NCBI Bookshelf Author Guide
          </a>{' '}
          for guidance on resolving submitter errors or select ‘Show help’
          below.
          <ErrorHeader>Error Severity</ErrorHeader>
          <Severities>
            <li>Error: must be fixed to successfully process submissions.</li>
            <li>Warning: should be reviewed for potential tagging issues.</li>
            <li>Query: should be addressed to ensure quality assurance.</li>
          </Severities>
        </TextWrapper>
        {showHistoryData ? (
          getTablesWithErrors()
        ) : (
          <>
            <div>
              <strong>
                {`Errors in  ${values.fileVersions[0]?.sourceFile.name}(V${
                  values.fileVersions.length
                }) on ${moment(values.updated).format('YYYY-MM-DD hh:mm:ss')}`}
              </strong>
            </div>
            <TableLocalData
              columns={columns}
              dataTable={data?.getErrors || []}
              headerHeight="50"
              key="book-component-errors"
              noDataMessage="No errors available"
            />
          </>
        )}

        <ShowMore>
          <Button
            background="#ffffff"
            color={th('colorPrimary')}
            onClick={() => {
              setShowHistory(!showHistory)
            }}
            outline
            primary
            size="small"
          >
            {`${showHistory ? 'hide history' : ' show history'}`}
          </Button>
        </ShowMore>
      </Wraper>

      <ActionBar
        items={[
          <ErrorsHelp
            book={book}
            bookComponent={values}
            data-test-id="book-component-feedback"
            key="error-help"
            primary
          />,
        ]}
        position="fixed"
        pushRightAfter={-1}
      />
    </>
  )
}

export default Errors
