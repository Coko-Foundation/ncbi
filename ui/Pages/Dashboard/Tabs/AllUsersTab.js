/* eslint-disable react/prop-types */

import React, { useState, useContext } from 'react'
import styled from 'styled-components'
import { useQuery } from '@apollo/client'

import { TextField as uiTextField } from '@pubsweet/ui'

import query from '../graphql'
import { TableLocalData } from '../../../components/Datatable'
import { SecondaryMenu, AdminIcon } from '../../../components'
import useMenu from '../../../common/useMenu'
import ConstantsContext from '../../../../app/constantsContext'
import GeneralUser from '../Modals/GeneralUser'

// #region Styles
const Root = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;
  width: 100%;
`

const TextField = styled(uiTextField)`
  margin: 0;
  max-height: 30px;
  padding-left: 10px;
`

const CheckIcon = styled(AdminIcon)`
  margin: 0 auto;
`
// #endregion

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

  const { data: orgList } = useQuery(query.GET_ORGANISATIONS)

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
      cellRenderer: () => ({ cellData }) =>
        cellData.isSysAdmin ? <CheckIcon /> : '',
      dataKey: 'auth',
      disableSort: true,
      label: 'System Admin',
    },
    {
      cellRenderer: () => ({ cellData }) =>
        cellData.isPDF2XMLVendor ? <CheckIcon /> : '',
      dataKey: 'auth',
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
          <Search
            key={0}
            searchValue={searchValue}
            setSearchValue={setSearchValue}
          />,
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
            onColumnClick={prp => {
              if (props.dataKey === 'id') prp.event.stopPropagation()
            }}
            /* eslint-disable-next-line no-shadow */
            onRowClick={({ rowData, index, data }) => {
              setRowModal({
                index,
                data,
                admin: rowData.auth.isSysAdmin,
                pdf2xmlVendor: rowData.auth.isPDF2XMLVendor,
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
