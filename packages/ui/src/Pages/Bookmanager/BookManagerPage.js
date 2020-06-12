/* eslint-disable no-shadow */
/* eslint-disable no-debugger */
/* eslint-disable prettier/prettier */
/* eslint-disable react/prop-types */
import React, { useEffect, useState } from 'react'
// eslint-disable-next-line import/no-extraneous-dependencies
import { useHistory } from 'react-router'
import styled from 'styled-components'
import { useQuery } from '@apollo/react-hooks'
import { Accordion } from '@pubsweet/ui'
import { th, lighten } from '@pubsweet/ui-toolkit'
import query from './graphql'
import useMenu from './../../common/useMenu'
import BookMetadata from './Modals/BookMetadata'
import BookSettings from './Modals/BookSettings'
import BookTeams from './Modals/BookTeams'
import BookUpload from './Modals/BookUpload'
import BookComponent from './Modals/BookComponent'
import { TableLocalData } from '../../components/Datatable'

const Root = styled.div`
  display: flex;
  flex-direction: column;
  margin-left: 20px;
  margin-right: 20px;
`
const Title = styled.div`
  color: ${th('colorText')};
  font-family: ${th('fontInterface')};
  font-size: ${th('fontSizeHeading5')};
  line-height: 52px;
`
const Line = styled.div`
  height: 1px;
  border: 1px solid ${lighten('colorPrimary', 0.8)};
`

const StyledTableLocalData = styled(TableLocalData)`
  > div {
    padding-bottom: 40px;
  }
`

const CenterSpan = styled.span`
  margin: auto;
`

const BookManagerPage = props => {
  const { bookId } = props.match.params

  const [rowModal, setRowModal] = useState()

  const { data } = useQuery(query.GET_BOOK_USERS, {
    variables: {
      id: bookId,
      input: {
        skip: 0,
        sort: { direction: 'asc', field: ['username'] },
        take: 10,
      },
    },
  })

  const { data: bookComponents } = useQuery(query.GET_BOOK_COMPONENTS, {
    variables: { bookId },
  })

  const setPageMenu = useMenu()
  const history = useHistory()
  useEffect(() => {
    if (data && data.getBook) {
      setPageMenu({
        payload: {
          page: [
            <BookUpload book={data.getBook} />,
            <BookMetadata book={data.getBook} />,
            <BookSettings book={data.getBook} />,
            <BookTeams book={data.getBook} />,
          ],
          pushRightAfter: 2,
        },
        type: 'update',
      })
    }
  }, [data])

  const columns = [
    {
      cellRenderer: () => ({ ...params }) => params.cellData,
      dataKey: 'title',
      disableSort: true,
      // dynamicHeight: true,
      label: 'Title',
    },
    {
      cellRenderer: () => () => <CenterSpan>1</CenterSpan>,
      dataKey: 'version_name',
      disableSort: true,
      flexGrow: 0,
      flexShrink: 0,
      label: 'Version',
      width: 100,
    },
    {
      cellRenderer: () => () => <CenterSpan>-</CenterSpan>,
      dataKey: 'isPublished',
      disableSort: true,
      flexGrow: 0,
      flexShrink: 0,
      label: 'Last Published',
      width: 150,
    },
    {
      cellRenderer: () => () => <CenterSpan>Previewing</CenterSpan>,
      dataKey: 'status',
      disableSort: true,
      flexGrow: 0,
      flexShrink: 0,
      label: 'Status',
      width: 100,
    },
    {
      cellRenderer: () => ({ ...params }) => params.cellData,
      dataKey: 'updated',
      disableSort: true,
      flexGrow: 0,
      flexShrink: 0,
      label: 'Last Updated',
      width: 200,
    },
  ]

  return (
    <Root>
      <Title>{data && data.getBook && data.getBook.title}</Title>
      <Accordion label="Front">to do</Accordion>
      <Line />
      <Accordion label="Body" startExpanded>
        <StyledTableLocalData
          columns={columns}
          dataTable={(bookComponents && bookComponents.getBookComponents) || []}
          headerHeight="40"
          key="BookComponentBody"
          noDataMessage="No Book Components found"
          onRowClick={({ rowData, index, data }) => {
            const bookComponentUrl = `/bookmanager/${bookId}/${rowData.id}`
            history.push(bookComponentUrl)
            // setRowModal(
            //   Object.assign(
            //     {
            //       data,
            //       index,
            //     },
            //     rowData,
            //   ),
            // )
          }}
          rowHeight="80"
        />
      </Accordion>
      <Line />
      <Accordion label="Back">to do</Accordion>
      {/* {rowModal ? (
        <BookComponent editMode rowData={rowModal} setRowData={setRowModal} />
      ) : null} */}
    </Root>
  )
}

export default BookManagerPage
