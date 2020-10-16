/* eslint-disable no-restricted-globals */
/* eslint-disable no-shadow */
/* eslint-disable no-param-reassign */
/* eslint-disable no-unused-vars */
/* eslint-disable sort-keys */
/* eslint-disable jsx-a11y/label-has-for */
/* eslint-disable no-unused-expressions */
/* eslint-disable react/prop-types */
import React, { useContext } from 'react'
import { Button, Icon } from '@pubsweet/ui'
import { useQuery } from '@apollo/react-hooks'
import DatePicker from 'react-datepicker'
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
} from '../../../components'
import ConstantsContext from '../../../../../client/app/constantsContext'
import { TableLocalData } from './../../../components/Datatable'

const Wraper = styled.div`
  display: flex;
  flex-direction: column;
  padding: ${th('gridUnit')};
  width: 100%;
`
const TextWrapper = styled.div`
  background: #eee;
  padding: ${th('gridUnit')};
`
const ShowMore = styled.div`
  width: 100%;
  display: flex;
  position: relative;
  border-bottom: 1px solid ${th('colorPrimary')};
  line-height: 0.1em;
  margin: 10px 0 20px;
  button {
    padding: 0 10px;
    position: absolute;
    bottom: -17px;
  }
`

const getSeverityIcon = errorType => {
  switch (errorType) {
    case 'Error':
      return <ErrorIcon background="red" />
    case 'Warning':
      return <WarningIcon />
    case 'Query':
      return <QueryIcon />
    default:
      return ''
    // code block
  }
}

const Errors = ({ values }) => {
  location.hash = 'errors'
  const { s } = useContext(ConstantsContext)
  const { data } = useQuery(query.GET_BOOK_COMPONENT_ERRORS, {
    variables: {
      bookComponentVersionId: values.fileVersions[0].id,
      showHistory: false,
    },
  })

  const columns = [
    {
      dataKey: 'name',
      disableSort: false,
      label: 'Name ',
      width: 550,
    },
    {
      dataKey: 'category',
      disableSort: true,
      label: 'Category',
      width: 550,
    },
    {
      cellRenderer: () => ({ cellData, rowData }) => (
        <span>
          {getSeverityIcon(cellData)}
          {cellData}
        </span>
      ),
      dataKey: 'severity',
      disableSort: true,
      label: 'Severity ',
      width: 550,
    },

    {
      dataKey: 'assignee',
      disableSort: true,
      label: 'Assignee',
      width: 450,
    },
    {
      cellRenderer: () => ({ cellData, rowData }) => <span>{cellData}</span>,
      dynamicHeight: true,
      dataKey: 'message',
      disableSort: true,
      label: 'Message ',
    },
  ]
  const dummyData = [
    {
      name: 'Task monitor',
      category: 'Task monitor',
      severity: 'Error',
      assignee: 'Bookshelf',
      message:
        'Mismatched end tag: expected </td>, got </list-item> in unnamed entity at line 79 char 155 of file:///Users/msword/AppData/Local/Temp/EXTYLES/TMP/RXPin.xml',
    },
    {
      name: 'Antivirus',
      category: 'Antivirus',
      severity: 'Warning',
      assignee: 'Bookshelf',
      message: 'Mismatched end tag: expected </td>, got </list-item> in un',
    },
    {
      name: 'Cross Reference',
      category: 'Cross Reference',
      severity: 'Query',
      assignee: 'Submitter',
    },
  ]
  return (
    <>
      <Wraper>
        <TextWrapper>
          Bookshelf errors are automatically reported to NCBI to resolve. View
          the NCBI Bookshelf Author Guide for guidance on resolving submitter
          errors or select ‘Show help’ below.
        </TextWrapper>
        <div>
          <strong>Errors in filename.docx (V1) on 2020-07-27 09:30:19</strong>
        </div>
        <TableLocalData
          columns={columns}
          dataTable={dummyData || []}
          headerHeight="50"
          key="book-component-errors"
          noDataMessage="No errors available"
        />
        <ShowMore>
          <Button outline primary size="small">
            show more
          </Button>
        </ShowMore>
      </Wraper>

      <ActionBar
        items={[
          <Button
            data-test-id="save-book-component-metadata"
            primary
            size="small"
            type="submit"
          >
            {s('form.showHelp')}
          </Button>,
        ]}
        position="fixed"
        pushRightAfter={1}
      />
    </>
  )
}

export default Errors
