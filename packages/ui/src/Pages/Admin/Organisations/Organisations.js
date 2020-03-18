/* eslint-disable no-debugger */
/* eslint-disable react/prop-types */
/* eslint-disable sort-keys */
import React, { useMemo, useState } from 'react'
import { useMutation } from '@apollo/react-hooks'
import styled from 'styled-components'
import { override, th } from '@pubsweet/ui-toolkit'
import { useModal } from '@pubsweet/ui/src/molecules/modal'
import { IconButton, Menu, Icon } from '@pubsweet/ui'
import { v4 as uuidv4 } from 'uuid'
import query from '../graphql'
import { Table } from '../../../components/Datatable'

import CreateOrganisation from './CreateOrganisation'
import { ActionBar, Confirm } from '../../../components'
import { SelectInformation, DeleteConfirmation } from './Modals'

import useMenu from '../../../common/useMenu'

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

const AdminPage = () => {
  const [selectedRows, setSelectedRows] = useState([])
  const [agreementStatus, setagreementStatus] = useState(false)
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
      label: 'Organisation',
    },
    {
      dataKey: 'email',
      disableSort: true,
      label: 'E-mail',
    },
    {
      cellRenderer: () => ({ cellData }) => (cellData ? 'Signed' : 'Pending'),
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

  const [updateOrg] = useMutation(query.UPDATE_ORGANISATION)

  const [deleteOrg] = useMutation(query.DELETE_ORGANISATION)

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

  const UpdateConfirmation = ({ hideModal }) => {
    const customLogic = () => {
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
    const conftx = useModal({
      component: data.filter(x => x.checked).length
        ? DeleteConfirmation(() =>
            deleteOrg({
              variables: { id: selectedRows.map(item => item.id) },
            }).then(() => refetchData(uuidv4())),
          )
        : SelectInformation,
    })

    return (
      <ActionIcon
        color="#fff"
        icon="trash"
        onClick={e => {
          conftx.showModal(e)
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
      { label: 'Signed', value: 'signed' },
      { label: 'Pending', value: 'pending' },
    ]

    return (
      <Menu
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
        value={agreementStatus || false}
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
