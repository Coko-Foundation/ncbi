/* eslint-disable sort-keys */
import React, { useMemo, useState } from 'react'
import { useMutation } from '@apollo/react-hooks'
import styled from 'styled-components'
import { override, th } from '@pubsweet/ui-toolkit'
import { useModal } from '@pubsweet/ui/src/molecules/modal'
import { IconButton, Menu } from '@pubsweet/ui'
import { v4 as uuidv4 } from 'uuid'
import query from './graphql'
import { Table } from './Datatable'

import CreateOrganisation from './modals/CreateOrganisation'
import { ActionBar } from '../../components'
import useMenu from '../../common/useMenu'

const Root = styled.div`
  display: flex;
  ${override('ui.Organization')};
`

const Link = styled.a`
  color: ${th('colorText')};
  font-family: ${th('fontInterface')};
  font-size: ${th('fontSizeBase')};
  line-height: ${th('gridUnit')};
  text-decoration: none;
`

const updateCache = (cache, { data }) => {
  // Fetch the todos from the cache
  const existingOrganisations = cache.readQuery({
    query: query.GET_ORGANISATIONS,
    variables: {
      input: {
        skip: 0,
        take: 10,
      },
    },
  })

  existingOrganisations.getOrganisations.results.push(data.createOrganisation)
  cache.writeQuery({
    data: { getOrganisations: existingOrganisations },
    query: query.GET_ORGANISATIONS,
  })
  return true
}

// eslint-disable-next-line no-unused-vars
const options = [
  { label: 'Pending', value: false },
  { label: 'Signed', value: true },
]

const AdminPage = () => {
  const [selectedRows, setSelectedRows] = useState([])
  const [uuid, refetchData] = useState(uuidv4())

  const columns = [
    {
      cellRenderer: 'checkbox',
      checkBoxFn: item => {
        if (item === true) {
          setSelectedRows('all')
          return
        }

        if (item.checked) {
          selectedRows.push(item)
          setSelectedRows(selectedRows)
        } else {
          const index = selectedRows.indexOf(item)
          if (index >= -1) selectedRows.splice(index, 1)
        }
      },
      dataKey: 'id',
      disableSort: true,
      headerRenderer: 'checkbox',
      headerRowRenderer: 'checkbox',
      width: '60',
    },
    {
      cellRenderer: (state, setState, columnProps) => ({
        cellData,

        rowData,
      }) => <Link href={`/admin/organisation/${rowData.id}`}>{cellData}</Link>,
      dataKey: 'name',
      disableSort: true,
      label: 'Organisation',
    },
    {
      dataKey: 'email',
      disableSort: true,
      label: 'E-mail',
    },
    {
      cellRenderer: (state, setState, columnProps) => ({ cellData }) =>
        cellData ? 'Signed' : 'Pending',
      dataKey: 'agreement',
      disableSort: true,
      label: 'Agreement',
    },
  ]

  const [createOrg] = useMutation(query.CREATE_ORGANISATION, {
    onCompleted: () => {
      refetchData(uuidv4())
    },
  })

  // eslint-disable-next-line no-unused-vars
  const [updateOrg] = useMutation(query.UPDATE_ORGANISATION, {
    // update: updateCache,
  })

  const [deleteOrg] = useMutation(query.DELETE_ORGANISATION)
  const deleteOrganisations = () => {
    selectedRows.forEach(item =>
      deleteOrg({ variables: { id: item.id } }).then(() =>
        refetchData(uuidv4()),
      ),
    )
  }

  const CreateOrganisationModal = useMemo(
    () => CreateOrganisation(createOrg),
    [],
  )
  const updateOrganisations = value => {
    selectedRows.forEach(item =>
      updateOrg({
        variables: {
          input: [
            {
              id: item.id,
              name: item.name,
              email: item.email,
              agreement: value,
            },
          ],
        },
      }).then(() => refetchData(uuidv4())),
    )
  }

  const ctx = useModal({ component: CreateOrganisationModal })

  useMenu([
    <IconButton
      icon="plus"
      onClick={e => {
        ctx.showModal(e)
      }}
      primary
    >
      New Organization
    </IconButton>,
  ])

  console.log(uuid)
  return (
    <Root>
      <Table
        columns={columns}
        key={`refetch-data-${uuid}`}
        perPage={10}
        query={query.GET_ORGANISATIONS}
        target="getOrganisations"
      />
      <ActionBar
        rightItems={[
          <Menu
            onChange={value => updateOrganisations(value)}
            options={options}
            placeholder="select agreement status"
          />,
          <IconButton icon="trash" onClick={deleteOrganisations} primary />,
        ]}
      />
    </Root>
  )
}

export default AdminPage
