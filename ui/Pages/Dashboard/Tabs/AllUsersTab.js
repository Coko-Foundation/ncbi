/* eslint-disable react/destructuring-assignment */
/* eslint-disable react/jsx-key */
/* eslint-disable no-shadow */
/* eslint-disable spaced-comment */
/* eslint-disable no-unused-vars */
/* eslint-disable no-debugger */
/* eslint-disable react/prop-types */
/* eslint-disable sort-keys */
import React, { useState, useContext, useEffect } from 'react'
import styled from 'styled-components'
import { Icon, TextField as uiTextField, Action } from '@pubsweet/ui'
import { CellMeasurerCache } from 'react-virtualized'
import { useQuery } from '@apollo/client'
import query from '../graphql'
import { Table, TableLocalData } from '../../../components/Datatable'
import { TableWithToolbar, SecondaryMenu, AdminIcon } from '../../../components'
import useMenu from '../../../common/useMenu'
import { OrganizationFilter } from '../../Filters'
import ConstantsContext from '../../../../app/constantsContext'
import InviteUser from '../Modals/InviteUser'
import GeneralUser from '../Modals/GeneralUser'

//#region Styles
const Root = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;
  width: 100%;
`

const Title = styled.span`
  font-weight: bold;
`

const Wrapper = styled.div`
  width: 200px;
`

const TextField = styled(uiTextField)`
  margin: 0;
  max-height: 30px;
  padding-left: 10px;
`

const RoundIcon = styled(Icon)`
  background: ${props => props.background};
  border-radius: 50%;
`

//#endregion

const cache = new CellMeasurerCache({
  fixedWidth: true,
  minHeight: 40,
})

const Search = ({ setSearchValue, searchValue }) => (
  <TextField
    data-test-id="search"
    key="searh"
    onChange={event => {
      setSearchValue(event.target.value)
    }}
    placeholder="search"
    value={searchValue}
  />
)

const UsersPage = ({ ...props }) => {
  // eslint-disable-next-line no-restricted-globals
  location.hash = 'users'
  const [searchValue, setSearchValue] = useState('')
  const [rowModal, setRowModal] = useState()
  const { s } = useContext(ConstantsContext)

  const variables = {}

  const { loading, data } = useQuery(query.GET_ALL_USERS, {
    notifyOnNetworkStatusChange: true,
    variables,
  })

  const { loading: orgLoading, data: orgList } = useQuery(
    query.GET_ORGANISATIONS,
  )

  const columns = [
    {
      cellRenderer: () => ({ ...params }) => params.cellData,
      dataKey: 'givenName',
      disableSort: true,
      label: 'Given Name',
      dynamicHeight: true,
      flexShrink: 0,
      flexGrow: 0,
      width: 400,
    },
    {
      dataKey: 'surname',
      disableSort: true,
      label: 'Surname',
    },
    {
      dataKey: 'username',
      disableSort: true,
      label: 'username',
    },
    {
      dataKey: 'email',
      disableSort: true,
      label: 'Email',
    },
    {
      cellRenderer: () => ({ cellData }) => (cellData ? <AdminIcon /> : ''),
      dataKey: 'admin',
      disableSort: true,
      label: 'System Admin',
    },
    {
      cellRenderer: () => ({ cellData }) => (cellData ? <AdminIcon /> : ''),
      dataKey: 'pdf2xmlVendor',
      disableSort: true,
      label: 'PDF2XML Vendor',
    },
  ]

  useMenu({
    pushRightAfter: 1,
  })

  return (
    <Root>
      <SecondaryMenu
        navLinkComponentsRight={[
          <Search searchValue={searchValue} setSearchValue={setSearchValue} />,
        ]}
      />
      <>
        {!loading && (
          <TableLocalData
            columns={columns}
            dataTable={data?.users || []}
            headerHeight={40}
            key="usersPage"
            noDataMessage={s('pages.noUsers')}
            onColumnClick={props => {
              if (props.dataKey === 'id') props.event.stopPropagation()
            }}
            onRowClick={({ rowData, index, data }) => {
              setRowModal({
                index,
                data,
                ...rowData,
              })
            }}
            rowHeight={40}
          />
        )}
        {rowModal ? (
          <GeneralUser
            editMode
            organization={null}
            organizationsList={orgList?.getOrganisations.results}
            rowData={rowModal}
            setRowData={setRowModal}
          />
        ) : null}
      </>
    </Root>
  )
}

export default UsersPage
