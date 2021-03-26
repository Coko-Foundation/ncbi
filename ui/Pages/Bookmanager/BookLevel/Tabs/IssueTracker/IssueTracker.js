/* eslint-disable no-restricted-globals */
/* eslint-disable no-unused-vars */
/* eslint-disable react/prop-types */
/* stylelint-disable declaration-no-important */
import React, { useState } from 'react'
import styled from 'styled-components'
import { ErrorText } from '@pubsweet/ui'
import { th } from '@pubsweet/ui-toolkit'

import query from '../../../graphql'
import {
  Button,
  TableWithToolbar,
  ActionBar as uiActionBar,
  ButtonGroup,
} from '../../../../../components'
import { Table } from '../../../../../components/Datatable'
import IssueModal from './IssueModal'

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
  margin-top: ${th('gridUnit')};
  padding: calc(${th('gridUnit')}* 2) 0;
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
      <span title={cellData}>{cellData}</span>
    ),
    dataKey: 'title',
    disableSort: true,
    label: 'Description',
  },
  {
    cellRenderer: () => ({ cellData, rowData }) => (
      <span title={cellData}>{cellData}</span>
    ),
    dynamicHeight: true,
    dataKey: 'updated',
    disableSort: true,
    label: 'Created',
  },
  {
    cellRenderer: () => ({ cellData, rowData }) => (
      <span title={cellData}>{cellData}</span>
    ),
    dynamicHeight: true,
    dataKey: 'updated',
    disableSort: true,
    label: 'Last Updated',
  },
  {
    cellRenderer: () => ({ cellData, rowData }) => (
      <span title={cellData}>{cellData}</span>
    ),
    dynamicHeight: true,
    dataKey: 'status',
    disableSort: true,
    label: 'Status',
  },
]

const IssueTracker = () => {
  location.hash = 'vendorissues'

  const [searchValue, setSearchValue] = useState('')
  const [modalIsOpen, setIsOpen] = useState(false)

  return (
    <>
      <ErrorText>
        Attention: This tab is not functional yet, you can only view the UI
      </ErrorText>
      <TopButtons pushRightAfter={2}>
        <Button
          onClick={e => {
            setIsOpen(true)
          }}
          outlined
        >
          New Issue
        </Button>
        <Button outlined>Hide Closed</Button>
      </TopButtons>
      <ContentWrapper>
        <TableWithToolbar
          pushRightAfter={2}
          query={query.GET_BOOKS}
          target="getBooks"
          tools={[]}
          variables={{
            input: {
              skip: 0,
              sort: { direction: 'asc', field: ['title'] },
              take: 10,
              search: {
                criteria: [
                  {
                    field: 'title',
                    operator: { fullSearch: searchValue },
                  },
                ],
              },
            },
          }}
        >
          {({
            checkboxColumn,
            selectedRows,
            setSelectedRows,
            loadedData,
            count,
          }) => (
            <Table
              columns={[checkboxColumn].concat(columns)}
              count={count}
              key="dashbaord"
              loadedData={loadedData}
              noDataMessage="No tasks available"
              onColumnClick={props => {
                if (props.dataKey === 'id') props.event.stopPropagation()
              }}
              onRowClick={({ rowData, event, index }) => {}}
              selectedRows={selectedRows}
              setSelectedRows={setSelectedRows}
            />
          )}
        </TableWithToolbar>
      </ContentWrapper>
      <ActionBar
        leftComponent={
          <ButtonGroup>
            <Button key="1" outlined>
              Close Issue
            </Button>
            <Button key="2" outlined>
              Reopen Issue
            </Button>
          </ButtonGroup>
        }
      />
      <IssueModal
        issue={[{ id: 3, content: 'hello world!' }]}
        modalIsOpen={modalIsOpen}
        setIsOpen={setIsOpen}
      />
    </>
  )
}

export default IssueTracker
