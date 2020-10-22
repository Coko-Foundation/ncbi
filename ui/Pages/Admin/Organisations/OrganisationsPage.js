/* eslint-disable no-shadow */
/* eslint-disable no-debugger */
/* eslint-disable react/prop-types */
/* eslint-disable sort-keys */
import React, { useContext, useState } from 'react'
import styled from 'styled-components'
import { override } from '@pubsweet/ui-toolkit'
import { TextField as uiTextField } from '@pubsweet/ui'

import query from '../graphql'

import { TableWithToolbar, SecondaryMenu } from '../../../components'
import { Table } from '../../../components/Datatable'
// import UpdateBulk from './UpdateBulk'
import DeleteBulk from './DeleteBulk'
import CreateOrganisation from './CreateOrganisation'
import useMenu from '../../../common/useMenu'
import ConstantsContext from '../../../../app/constantsContext'

// #region styled-components
const Root = styled.div`
  display: flex;
  ${override('ui.Organization')};
`

const TextField = styled(uiTextField)`
  margin: 0;
  max-height: 30px;
  padding-left: 10px;
`

// #endregion

const SearchMenu = ({ triggerSearch }) => {
  const [textSearch, setTextSearch] = useState('')
  return (
    <TextField
      data-test-id="search"
      onChange={event => {
        setTextSearch(event.target.value)
        triggerSearch(event.target.value)
      }}
      placeholder="search"
      value={textSearch}
    />
  )
}

const OrganisationsPage = props => {
  const [searchValue, setSearchValue] = useState('')

  const columns = [
    {
      cellRenderer: () => ({ cellData, rowData }) => <span>{cellData}</span>,
      dataKey: 'name',
      dynamicHeight: true,
      disableSort: true,
      label: 'Organization',
    },
    {
      cellRenderer: () => ({ cellData }) => (
        <span>
          {cellData ? cellData[0].toUpperCase() + cellData.slice(1) : ''}
        </span>
      ),
      dataKey: 'organizationType',
      label: 'Type',
    },
    {
      dataKey: 'email',
      disableSort: true,
      label: 'E-mail',
    },
  ]

  const { s } = useContext(ConstantsContext)

  useMenu({
    pushRightAfter: 2,
    page: [<CreateOrganisation />],
  })

  return (
    <>
      <SecondaryMenu
        navLinkComponentsRight={[
          <SearchMenu
            triggerSearch={value => {
              setSearchValue(value)
            }}
          />,
        ]}
      />
      <Root>
        {' '}
        <TableWithToolbar
          pushRightAfter={0}
          query={query.GET_ORGANISATIONS}
          target="getOrganisations"
          tools={[DeleteBulk]}
          variables={{
            input: {
              skip: 0,
              sort: { direction: 'asc', field: ['name'] },
              take: 10,
              search: {
                criteria: [
                  { field: 'name', operator: { fullSearch: searchValue } },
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
              key="table"
              loadedData={loadedData}
              noDataMessage={s('pages.noOrg')}
              onColumnClick={props => {
                if (props.dataKey === 'id') props.event.stopPropagation()
              }}
              onRowClick={({ rowData }) =>
                props.history.push(`/admin/organization/${rowData.id}`)
              }
              selectedRows={selectedRows}
              setSelectedRows={setSelectedRows}
            />
          )}
        </TableWithToolbar>
      </Root>
    </>
  )
}

export default OrganisationsPage
