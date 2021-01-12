/* eslint-disable react/prop-types */
import React, { useContext, useState } from 'react'
import styled from 'styled-components'

import { TextField as uiTextField } from '@pubsweet/ui'

import query from '../graphql'
import { TableWithToolbar, SecondaryMenu } from '../../../components'
import { Table } from '../../../components/Datatable'
import DeleteBulk from './DeleteBulk'
import CreateOrganisation from './CreateOrganisation'
import ConstantsContext from '../../../../app/constantsContext'

// #region styled-components
const Root = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;
  width: 100%;

  > div:first-child {
    flex-grow: 1;
  }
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

const OrganisationsPage = ({ props }) => {
  // eslint-disable-next-line no-restricted-globals
  location.hash = 'main'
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
          {cellData.type
            ? cellData.type[0].toUpperCase() + cellData.type.slice(1)
            : ''}
        </span>
      ),
      dataKey: 'settings',
      label: 'Type',
    },
    {
      dataKey: 'email',
      disableSort: true,
      label: 'E-mail',
    },
  ]

  const { s } = useContext(ConstantsContext)

  return (
    <Root>
      <SecondaryMenu
        navLinkComponents={[<CreateOrganisation key="create-organization" />]}
        navLinkComponentsRight={[
          <SearchMenu
            key="search"
            triggerSearch={value => {
              setSearchValue(value)
            }}
          />,
        ]}
      />
      <Root>
        {' '}
        <TableWithToolbar
          pushRightAfter={-1}
          query={query.GET_ORGANISATIONS}
          target="getOrganisations"
          tools={{ right: [DeleteBulk] }}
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
          }) => {
            return (
              <Table
                columns={[checkboxColumn].concat(columns)}
                count={count}
                key="table"
                loadedData={loadedData}
                noDataMessage={s('pages.noOrg')}
                onColumnClick={prop => {
                  if (prop.dataKey === 'id') prop.event.stopPropagation()
                }}
                onRowClick={({ rowData }) =>
                  props.history.push(`/admin/organization/${rowData.id}`)
                }
                selectedRows={selectedRows}
                setSelectedRows={setSelectedRows}
              />
            )
          }}
        </TableWithToolbar>
      </Root>
    </Root>
  )
}

export default OrganisationsPage
