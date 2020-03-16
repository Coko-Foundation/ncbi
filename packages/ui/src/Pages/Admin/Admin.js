/* eslint-disable no-debugger */
import React, { useMemo } from 'react'
import { useMutation } from '@apollo/react-hooks'
import styled from 'styled-components'
import { override } from '@pubsweet/ui-toolkit'
import { useModal } from '@pubsweet/ui/src/molecules/modal'
import { IconButton } from '@pubsweet/ui'
import query from './graphql'
import { Table } from './Datatable'

import CreateOrganisation from './modals/CreateOrganisation'

import useMenu from '../../common/useMenu'

const Root = styled.div`
  display: flex;
  ${override('ui.Organization')};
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

const columns = [
  {
    cellRenderer: 'checkbox',
    checkBoxFn: item => {
      console.log(item, 'checkbox')
    },
    dataKey: 'id',
    disableSort: true,
    headerRenderer: 'checkbox',
    headerRowRenderer: 'checkbox',
    width: '60',
  },
  {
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

const AdminPage = () => {
  const [createOrg] = useMutation(query.CREATE_ORGANISATION, {
    update: updateCache,
  })

  const [updateOrg] = useMutation(query.UPDATE_ORGANISATION, {
    update: updateCache,
  })

  const CreateOrganisationModal = useMemo(
    () => CreateOrganisation(createOrg),
    [],
  )

  // updateOrg({ variables: { input: { id: 5, agreement: true } } })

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

  return (
    <Root>
      <Table
        columns={columns}
        perPage={10}
        query={query.GET_ORGANISATIONS}
        target="getOrganisations"
      />
    </Root>
  )
}

export default AdminPage
