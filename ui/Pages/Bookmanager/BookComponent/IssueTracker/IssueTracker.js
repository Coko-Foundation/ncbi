/* eslint-disable react/jsx-key */
/* eslint-disable no-restricted-globals */
/* eslint-disable no-unused-vars */
/* eslint-disable react/prop-types */
/* stylelint-disable declaration-no-important */
import React, { useState, useEffect } from 'react'
import styled from 'styled-components'
import { th } from '@pubsweet/ui-toolkit'
import { useMutation } from '@apollo/client'
import { getOperationName } from '@apollo/client/utilities'
import query from '../../graphql'
import {
  Button,
  ActionBar as uiActionBar,
  TableWithToolbar,
  Notification,
} from '../../../../components'
import { getDisplayName, getLongDate } from '../../../../common/utils'
import { Table } from '../../../../components/Datatable'
import IssueModal from './IssueModal'

const Page = styled.div`
  /* height: 100%; */
`

const TopButtons = styled.div`
  align-self: center;
  display: flex;
  padding: 0 calc(${th('gridUnit')}* 2);

  button:nth-child(${props => props.pushRightAfter}) {
    margin-left: auto !important;
  }
`

const ActionBar = styled(uiActionBar)`
  bottom: 0;
  position: fixed;
  width: 100%;
`

const ContentWrapper = styled.div`
  margin-bottom: 16px;
  /* /*padding: calc(${th('gridUnit')}* 2) 0; */
`

const columns = [
  {
    cellRenderer: () => ({ cellData }) => (
      <span title={cellData}>{cellData}</span>
    ),
    dataKey: 'title',
    disableSort: true,
    label: 'Title',
  },
  {
    cellRenderer: () => ({ cellData }) => (
      // eslint-disable-next-line react/no-danger
      <div dangerouslySetInnerHTML={{ __html: cellData }} />
    ),
    dynamicHeight: true,
    dataKey: 'content',
    disableSort: true,
    label: 'Description',
  },
  {
    cellRenderer: () => ({ cellData, rowData }) => (
      <span title={cellData}>
        {' '}
        {getLongDate(cellData)} by {getDisplayName(rowData.user || {})}
      </span>
    ),
    // width: 600,
    dataKey: 'created',
    disableSort: true,
    label: 'Created',
  },
  {
    cellRenderer: () => ({ cellData, rowData }) => (
      <span title={cellData}>{getLongDate(cellData)} </span>
    ),
    dynamicHeight: true,
    dataKey: 'updated',
    disableSort: true,
    label: 'Last Updated',
    // width: 600,
  },
  {
    cellRenderer: () => ({ cellData }) => (
      <span title={cellData}>
        {cellData.charAt(0).toUpperCase() + cellData.slice(1)}
      </span>
    ),
    dynamicHeight: true,
    dataKey: 'status',
    disableSort: true,
    width: 300,
    label: 'Status',
  },
]

const IssueTracker = ({ bookComponentId }) => {
  location.hash = 'vendorissues'

  const [hideClosed, setHideClosed] = useState(true)

  const [updateIssue] = useMutation(query.UPDATE_ISSUE)
  const [createComment] = useMutation(query.NEW_COMMENT)

  const [issue, setIssue] = useState({})

  const [modalIsOpen, setIsOpen] = useState(false)
  const [selectedRows, setSelectedRows] = useState([])
  const [criterias, setCriterias] = useState([])

  const updateStatus = async status => {
    await updateIssue({
      refetchQueries: [getOperationName(query.GET_VENDOR_ISSUESDT)],

      variables: {
        id: selectedRows,
        status,
      },
    })
      .then(res => {
        Notification({
          type: 'success',
          message: 'Issues updated',
        })

        setSelectedRows([])
        setIsOpen(false)
      })
      .catch(res => {
        Notification({
          type: 'danger',
          message: 'Issues could not be updated ',
        })
      })

    const verb = status === 'open' ? 'opened' : 'closed'
    const content = `Issue ${verb}`

    await Promise.all(
      selectedRows.map(id =>
        createComment({
          variables: {
            type: 'bot',
            issueId: id,
            content,
          },
        }),
      ),
    )
  }

  const CloseIssue = () => (
    <Button key="1" onClick={() => updateStatus('closed')} outlined>
      Close Issue
    </Button>
  )

  const OpenIssue = () => (
    <Button key="2" onClick={() => updateStatus('open')} outlined>
      Reopen Issue
    </Button>
  )

  useEffect(() => {
    if (hideClosed) {
      setCriterias([
        {
          field: 'bookComponentId',
          operator: { eq: bookComponentId },
        },
        {
          field: 'status',
          operator: { eq: 'open' },
        },
      ])
    } else {
      setCriterias([
        {
          field: 'bookComponentId',
          operator: { eq: bookComponentId },
        },
      ])
    }
  }, [hideClosed])

  return (
    <Page>
      <TopButtons pushRightAfter={2}>
        <Button
          onClick={e => {
            setIssue({})
            setIsOpen(true)
          }}
          outlined
        >
          New Issue
        </Button>

        <Button
          onClick={() => {
            setHideClosed(!hideClosed)
          }}
          outlined
        >
          {hideClosed ? 'Show' : 'Hide'} Closed
        </Button>
      </TopButtons>
      <ContentWrapper>
        <TableWithToolbar
          query={query.GET_VENDOR_ISSUESDT}
          selected={selectedRows}
          target="getIssuesDatatable"
          tools={{
            right: [],
            left: [CloseIssue, OpenIssue],
          }}
          variables={{
            input: {
              skip: 0,
              sort: { direction: 'desc', field: ['created'] },
              take: 10,
              search: {
                criteria: criterias,
              },
            },
          }}
        >
          {({
            checkboxColumn,
            selectedRows: inerSelectedRows,
            setSelectedRows: inerSetSelctedRows,
            loadedData,
            count,
          }) => {
            useEffect(() => {
              setSelectedRows(inerSelectedRows)
            }, [inerSelectedRows])

            return (
              <Table
                columns={[checkboxColumn].concat(columns)}
                count={count}
                headerHeight={50}
                key="issues"
                loadedData={loadedData}
                noDataMessage="No issues created yet"
                onColumnClick={props => {
                  if (props.dataKey === 'id') props.event.stopPropagation()
                }}
                onRowClick={({ rowData, event, index }) => {
                  setIssue(rowData)
                  setIsOpen(true)
                }}
                rowHeight={40}
                selectedRows={selectedRows}
                setSelectedRows={inerSetSelctedRows}
              />
            )
          }}
        </TableWithToolbar>
      </ContentWrapper>

      <IssueModal
        bookComponentId={bookComponentId}
        issue={issue}
        modalIsOpen={modalIsOpen}
        setIsOpen={setIsOpen}
      />
    </Page>
  )
}

export default IssueTracker
