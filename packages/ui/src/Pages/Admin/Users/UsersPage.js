/* eslint-disable no-unused-vars */
/* eslint-disable no-debugger */
/* eslint-disable react/prop-types */
/* eslint-disable sort-keys */
import React, { useState } from 'react'
import styled from 'styled-components'
import { th } from '@pubsweet/ui-toolkit'
import { v4 as uuidv4 } from 'uuid'
import query from '../graphql'
import { Table } from '../../../components/Datatable'
import UpdateUsersBulk from './UpdateBulk'
import UpdateTeamsBulk from './UpdateTeamsBulk'
import UsersModal from './Modals/UserModal'
import { ActionBar } from '../../../components'

// import useMenu from '../../../common/useMenu'

const Root = styled.div`
  display: flex;
`

const Wrapper = styled.div`
  width: 200px;
`
const Link = styled.a`
  color: ${th('colorText')};
  font-family: ${th('fontInterface')};
  font-size: ${th('fontSizeBase')};
  line-height: ${th('gridUnit')};
  text-decoration: none;
`

const UsersPage = ({ organisationId, teams }) => {
  const [selectedRows, setSelectedRows] = useState([])
  const [uuid, refetchData] = useState(uuidv4())

  // console.log('--userspage--', teams)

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
        // console.log('cellData, rowData ', cellData, rowData)
        <UsersModal
          cellData={cellData}
          editMode
          refetchData={refetchData}
          rowData={rowData}
          teams={teams}
        >
          {cellData}
        </UsersModal>
      ),
      dataKey: 'givenName',
      disableSort: true,
      label: 'Given Name',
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
      label: 'E-mail',
    },
    {
      // cellRenderer: () => ({ cellData, rowData }) =>
      //   cellData ? 'Accepted' : 'Pending',
      dataKey: 'status',
      disableSort: true,
      label: 'Accepted',
    },
    {
      cellRenderer: () => ({ cellData, rowData }) => {
        if (cellData.length <= 1) return cellData[0].name
        return cellData.map(item => `${item.name}, `)
      },
      dataKey: 'teams',
      disableSort: true,
      label: 'Teams',
    },
  ]

  return (
    <Root>
      {/* <Wrapper>
        <UsersModal editMode refetchData={refetchData} />
      </Wrapper> */}
      <Table
        columns={columns}
        key={`refetch-data-${uuid}`}
        perPage={10}
        query={query.GET_ORGANISATION_USERS}
        target="getOrganisation.users"
        variables={{
          id: organisationId,
          input: {
            skip: 0,
            sort: { direction: 'asc', field: ['username'] },
            take: 10,
          },
        }}
      />
      <ActionBar
        rightItems={[
          <UpdateTeamsBulk
            organisation={organisationId}
            organisationId={organisationId}
            refetchData={refetchData}
            selectedRows={selectedRows}
            teams={teams}
          />,
          <UpdateUsersBulk
            organisationId={organisationId}
            refetchData={refetchData}
            selectedRows={selectedRows}
          />,
        ]}
      />
    </Root>
  )
}

export default UsersPage
