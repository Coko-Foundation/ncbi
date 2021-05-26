/* eslint-disable no-underscore-dangle */
/* eslint-disable no-unused-vars */
/* eslint-disable react/prop-types */
import React, { useState, useContext } from 'react'
import styled from 'styled-components'
import { TextField } from '@pubsweet/ui'
import { grid } from '@pubsweet/ui-toolkit'
import query from '../graphql'
import { Table } from '../../../components/Datatable'
import useMenu from '../../../common/useMenu'
// import CurrentUserContext from '../../../../app/userContext'

import {
  DocumentIcon,
  TableWithToolbar,
  Button,
  NavBar,
  SvgIcon,
  Filter,
  ButtonGroup,
} from '../../../components'
import {
  DeleteBulk,
  ArchiveBulk,
  ApproveBulk,
  DownloadBulk,
  ReadyPublishBulk,
  PublishBulk,
} from '../BulkActions'
import CreateBook from '../Modals/CreateBook'

import Collection from '../Modals/CreateCollection'

const Root = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;
  width: 100%;
`

const ButtonsWrapper = styled.div`
  padding: 0 ${grid(2)};
`

const TitleWrap = styled.div`
  display: flex;
  flex-direction: column;
  justify-content: center;
  line-height: 18px;
  min-height: 50px;
  width: 100%;

  span {
    color: #5c5a5a;
    font-size: 14px;
  }
`

const SearchMenu = ({ triggerSearch }) => {
  const [textSearch, setTextSearch] = useState('')
  return (
    <TextField
      onChange={event => setTextSearch(event.target.value)}
      placeholder="Search"
      value={textSearch}
    />
  )
}

const HideArchive = () => <Button>Hide archived</Button>
const FilterButton = () => <Button icon="filter" />

const filterItems = [
  {
    label: 'Organization',
    elements: [
      { label: 'organization X', isChecked: false },
      { label: 'organization Y', isChecked: false },
      { label: 'organization Z', isChecked: false },
    ],
  },
  {
    label: 'Edition',
    elements: [
      { label: '1st Edition', isChecked: false },
      { label: '2nd Edition', isChecked: false },
    ],
  },
]

const NavigationBar = () => {
  const title = 'Collections and books'
  const [filterOpened, setFilterOpened] = useState(false)
  return (
    <div>
      <NavBar>{title}</NavBar>
      <Filter isOpened={filterOpened} items={filterItems} />
    </div>
  )
}

const BooksCollectionsPage = ({
  canCreateBookCollection,
  organization,
  props: {
    history,
    match: {
      params: { organizationid },
    },
  },
}) => {
  const [searchValue, setSearchValue] = useState('')

  const bookQuery = query.GET_DASHBOARD
  // eslint-disable-next-line no-restricted-globals
  location.hash = 'books-collections'

  const columns = [
    {
      cellRenderer: () => ({ cellData }) => (
        <DocumentIcon format={cellData || 'word'} /> // todo: this has to be changed depending on the collection type
      ),
      dataKey: 'workflow',
      disableSort: true,
      width: 100,
      label: 'Source',
    },
    {
      cellRenderer: () => ({ rowData }) => {
        let iconName = 'book'
        const typeBook = rowData.__typename?.toLowerCase()

        if (typeBook === 'book')
          if (
            rowData.workflow === 'word' ||
            rowData.settings.chapterIndependently
          ) {
            iconName = 'bookWithChapters'
          }

        if (typeBook === 'collection') {
          iconName = 'collection'
        }

        return <SvgIcon name={iconName} />
      },
      dataKey: 'workflow',
      disableSort: true,
      width: 70,
      label: 'Type',
    },
    {
      cellRenderer: () => ({ cellData, rowData }) => (
        <TitleWrap>
          <strong>
            <div
              // eslint-disable-next-line react/no-danger
              dangerouslySetInnerHTML={{ __html: cellData }}
              title={cellData}
            />
          </strong>
          <span> {rowData.organisation?.name}</span>
        </TitleWrap>
      ),
      dynamicHeight: true,
      dataKey: 'title',
      disableSort: true,
      label: 'Title',
    },
    // {
    //   cellRenderer: () => ({ cellData, rowData }) => (
    //     <span title={cellData}>{new Date(cellData).toLocaleDateString()}</span>
    //   ),
    //   dynamicHeight: true,
    //   dataKey: 'updated',
    //   disableSort: true,
    //   label: 'Last Updated',
    // },

    // {
    //   cellRenderer: () => ({ cellData, rowData }) => (
    //     <span title={cellData}>{new Date(cellData).toLocaleDateString()}</span>
    //   ),
    //   dynamicHeight: true,
    //   dataKey: 'updated',
    //   disableSort: true,
    //   label: 'Last Published',
    // },
  ]

  const tools = {
    left: [PublishBulk, ReadyPublishBulk, ApproveBulk],
    right: [DownloadBulk, ArchiveBulk, DeleteBulk],
  }

  useMenu({
    pushRightAfter: 1,
    // page: [<CreateBook key={1} />],
  })

  return (
    <Root>
      {canCreateBookCollection && (
        <ButtonsWrapper>
          <ButtonGroup>
            <CreateBook organization={organization} />
            <Collection organization={organization} />
          </ButtonGroup>
        </ButtonsWrapper>
      )}
      <TableWithToolbar
        pushRightAfter={3}
        query={bookQuery}
        target="getDashboard"
        tools={tools}
        variables={{
          input: {
            skip: 0,
            sort: { direction: 'asc', field: ['title'] },
            take: 10,
            search: {
              criteria: [
                { field: 'title', operator: { fullSearch: searchValue } },
                { field: 'organisationId', operator: { eq: organizationid } },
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
            noDataMessage="No books available"
            onColumnClick={props => {
              if (props.dataKey === 'id') props.event.stopPropagation()
            }}
            // eslint-disable-next-line no-shadow
            onRowClick={({ rowData, event, index }) => {
              // eslint-disable-next-line no-underscore-dangle
              const pageType =
                rowData.__typename === 'Book'
                  ? 'bookmanager'
                  : 'collectionmanager'

              const bcId =
                (rowData.workflow === 'xml' || rowData.workflow === 'pdf') &&
                !rowData.settings.chapterIndependently
                  ? rowData.bookComponents[0]?.bookComponentVersionId
                  : ''

              if (rowData.organisation?.id) {
                history.push(
                  `/organizations/${rowData.organisation?.id}/${pageType}/${rowData.id}/${bcId}`,
                )
              }
            }}
            rowHeight={100}
            selectedRows={selectedRows}
            // setPagination={setPagination}
            setSelectedRows={setSelectedRows}
            target="getBooks"
            variables={{
              input: {
                skip: 0,
                sort: { direction: 'asc', field: ['title'] },
                take: 10,
                search: {
                  criteria: [
                    { field: 'title', operator: { fullSearch: searchValue } },
                    {
                      field: 'organisationId',
                      operator: { eq: organizationid },
                    },
                  ],
                },
              },
            }}
          />
        )}
      </TableWithToolbar>
    </Root>
  )
}

export default BooksCollectionsPage
