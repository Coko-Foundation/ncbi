/* eslint-disable react/prop-types */
/* eslint-disable sort-keys */
import React, { useMemo, useState } from 'react'
import { useMutation } from '@apollo/react-hooks'
import styled from 'styled-components'
import { override, th } from '@pubsweet/ui-toolkit'
import { useModal } from '@pubsweet/ui/src/molecules/modal'
import { IconButton, Menu, Icon } from '@pubsweet/ui'
import { v4 as uuidv4 } from 'uuid'
import query from './graphql'
import { Table } from './Datatable'

import CreateOrganisation from './modals/CreateOrganisation'
import { ActionBar, Confirm, Information } from '../../components'

import useMenu from '../../common/useMenu'

const Root = styled.div`
  display: flex;
  ${override('ui.Organization')};
`
const ActionIcon = styled(Icon)`
  padding: 5px 5px;
  vertical-align: text-top;
  background: #e76218;
  cursor: pointer;
  margin-left: 10px;
`
const Link = styled.a`
  color: ${th('colorText')};
  font-family: ${th('fontInterface')};
  font-size: ${th('fontSizeBase')};
  line-height: ${th('gridUnit')};
  text-decoration: none;
`

// eslint-disable-next-line no-unused-vars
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

const AdminPage = () => {
  const [selectedRows, setSelectedRows] = useState([])
  const [agreementStatus, setagreementStatus] = useState(false)
  const [uuid, refetchData] = useState(uuidv4())

  const rowsSelection = item => {
    if (item === true) {
      setSelectedRows('all')
      // todo: fix the selection of all items
      return
    }
    if (item.checked) {
      selectedRows.push(item)
      setSelectedRows(selectedRows)
    } else {
      const index = selectedRows.indexOf(item)
      if (index >= -1) selectedRows.splice(index, 1)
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
      cellRenderer: (state, setState, columnProps) => ({
        cellData,
        rowData,
      }) => (
        <Link href={`/admin/organisation/${rowData.id}`}>
          <strong>{cellData}</strong>
        </Link>
      ),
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

  const CreateOrganisationModal = useMemo(
    () => CreateOrganisation(createOrg),
    [],
  )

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

  const SelectInformation = ({ hideModal }) => (
    <Information
      hideModal={hideModal}
      title="Select at least one record"
      type="warning"
    />
  )

  const DeleteConfirmation = ({ hideModal }) => {
    const customLogic = () => {
      deleteOrganisations()
      hideModal()
    }
    return (
      <Confirm
        confirmAction={customLogic}
        description="This action can't be reversed"
        hideModal={hideModal}
        title="Are you sure you want to delete these organizations? "
      />
    )
  }

  const UpdateConfirmation = ({ hideModal }) => {
    const customLogic = () => {
      console.log(agreementStatus)
      updateOrganisations(agreementStatus)
      hideModal()
    }
    return (
      <Confirm
        confirmAction={customLogic}
        hideModal={hideModal}
        title="Are you sure you want to update these organizations? "
      />
    )
  }

  const DeleteBulk = ({ data }) => {
    const conftx = useModal({ component: DeleteConfirmation })
    const ctxInfo = useModal({ component: SelectInformation })

    return (
      <ActionIcon
        color="#fff"
        icon="trash"
        onClick={e => {
          data.filter(x => x.checked).length
            ? conftx.showModal(e)
            : ctxInfo.showModal(e)
        }}
        primary
      >
        trash
      </ActionIcon>
    )
  }

  const UpdateBulk = ({ data }) => {
    const ctxInfo = useModal({ component: SelectInformation })
    const confirmUpdatetx = useModal({
      component: UpdateConfirmation,
    })
    const options = [
      {
        label: 'Pending',
        value: 'false',
      },
      {
        label: 'Signed',
        value: 'true',
      },
    ]

    return (
      <Menu
        value={agreementStatus || false}
        onChange={e => {
          if (selectedRows.filter(x => x.checked).length) {
            setagreementStatus(e)
            confirmUpdatetx.showModal(e)
          } else {
            ctxInfo.showModal(e)
          }
          setagreementStatus()
        }}
        options={options}
        placeholder="Agreement"
      />
    )
  }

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
          <UpdateBulk data={selectedRows} />,
          <DeleteBulk data={selectedRows} />,
        ]}
      />
    </Root>
  )
}

export default AdminPage
