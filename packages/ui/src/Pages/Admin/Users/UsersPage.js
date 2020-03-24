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
import UsersModal from './Modals/UserModal'
import { ActionBar } from '../../../components'

// import useMenu from '../../../common/useMenu'

const Root = styled.div`
  ${override('ui.Users')};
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

const UsersPage = ({ organisationId }) => {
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
    // {
    //   cellRenderer: () => ({ cellData, rowData }) => (
    //     <Link href={`/admin/organisation/${rowData.id}`}>
    //       <strong>{cellData}</strong>
    //     </Link>
    //   ),
    //   dataKey: 'username',
    //   disableSort: true,
    //   label: 'Name',
    // },
    // {
    //   dataKey: 'username',
    //   disableSort: true,
    //   label: 'Surname',
    // },
    // {
    //   dataKey: 'username',
    //   disableSort: true,
    //   label: 'E-mail',
    // },
    // {
    //   cellRenderer: () => ({ cellData }) => (cellData ? 'Accepted' : 'Pending'),
    //   dataKey: 'agreeusernamement',
    //   disableSort: true,
    //   label: 'Accepted',
    // },
  ]

  return (
    <>
      <Wrapper>
        {/* <UsersModal editMode refetchData={refetchData} /> */}
      </Wrapper>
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
          <UpdateUsersBulk
          // refetchData={refetchData}
          // selectedRows={selectedRows}
          />,
        ]}
      />
    </>
  )
}

export default UsersPage
