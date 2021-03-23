/* eslint-disable react/prop-types */
import React, { useContext } from 'react'
import styled from 'styled-components'
import query from '../graphql'
import { Table } from '../../../components/Datatable'
import { TableWithToolbar, SecondaryMenu } from '../../../components'
import DeleteBulkOrg from '../BulkActions/DeleteBulkOrg'
import CreateOrganisation from '../Modals/CreateOrganisation'
import ConstantsContext from '../../../../app/constantsContext'

// #region styled-components
const Root = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;
  width: 100%;
`

const OrganisationsList = ({ props }) => {
  // eslint-disable-next-line no-restricted-globals
  location.hash = 'organizations'
  // const [searchValue, setSearchValue] = useState('')
  const searchValue = ''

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
        // navLinkComponentsRight={[
        //   <SearchMenu
        //     key="search"
        //     triggerSearch={value => {
        //       setSearchValue(value)
        //     }}
        //   />,
        // ]}
      />

      <TableWithToolbar
        pushRightAfter={-1}
        query={query.GET_ORGANISATIONS}
        target="getOrganisations"
        tools={{ right: [DeleteBulkOrg] }}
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
              onRowClick={({ rowData }) => {
                return props.history?.push(`/organizations/${rowData.id}`)
              }}
              selectedRows={selectedRows}
              setSelectedRows={setSelectedRows}
            />
          )
        }}
      </TableWithToolbar>
    </Root>
  )
}

export default OrganisationsList
