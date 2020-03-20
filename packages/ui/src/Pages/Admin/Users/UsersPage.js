/* eslint-disable no-debugger */
/* eslint-disable react/prop-types */
/* eslint-disable sort-keys */
import React, { useState } from 'react'
import styled from 'styled-components'
import { override, th } from '@pubsweet/ui-toolkit'
import { v4 as uuidv4 } from 'uuid'

import query from '../graphql'

import { Table } from '../../../components/Datatable'
import UpdateUsersBulk from './UpdateBulk'
// import DeleteBulk from './DeleteBulk'

import UsersModal from './Modals/UserModal'
import { ActionBar } from '../../../components'

// import useMenu from '../../../common/useMenu'

const Root = styled.div`
  display: flex;
  ${override('ui.Users')};
`
const Right = styled.div`
  margin-left: auto;
  /* width: 100%; */
`

const Link = styled.a`
  color: ${th('colorText')};
  font-family: ${th('fontInterface')};
  font-size: ${th('fontSizeBase')};
  line-height: ${th('gridUnit')};
  text-decoration: none;
`

const UsersPage = () => {
  const [selectedRows, setSelectedRows] = useState([])
  const [uuid, refetchData] = useState(uuidv4())

  const rowsSelection = item => {
    if (item === true) {
      setSelectedRows('all')
      return
    }
    if (item.checked) {
      selectedRows.push(item.id)
      setSelectedRows(selectedRows)
    } else {
      setSelectedRows(selectedRows.filter(id => id !== item.id))
    }
  }

  const columns = [
    {
      cellRenderer: 'checkbox',
      checkBoxFn: item => rowsSelection(item),
      dataKey: 'id',
      disableSort: true,
      headerRenderer: 'checkbox',
      headerRowRenderer: 'checkbox',
      width: '100',
    },
    {
      cellRenderer: () => ({ cellData, rowData }) => (
        <Link href={`/admin/organisation/${rowData.id}`}>
          <strong>{cellData}</strong>
        </Link>
      ),
      dataKey: 'name',
      disableSort: true,
      label: 'Name',
    },
    {
      dataKey: 'name',
      disableSort: true,
      label: 'Surname',
    },
    {
      dataKey: 'email',
      disableSort: true,
      label: 'E-mail',
    },
    {
      cellRenderer: () => ({ cellData }) => (cellData ? 'Accepted' : 'Pending'),
      dataKey: 'agreement',
      disableSort: true,
      label: 'Accepted',
    },
  ]

  return (
    <Root>
      <UsersModal editMode refetchData={refetchData} />
      {/* <Table
        columns={columns}
        key={`refetch-data-${uuid}`}
        perPage={10}
        query={query.GET_ORGANISATIONS}
        target="getOrganisations"
      /> */}
      <ActionBar
        rightItems={[
          <UpdateUsersBulk
          // refetchData={refetchData}
          // selectedRows={selectedRows}
          />,
          //   <DeleteBulk refetchData={refetchData} selectedRows={selectedRows} />,
        ]}
      />
    </Root>
  )
}

export default UsersPage
