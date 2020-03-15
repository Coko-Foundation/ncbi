import React from 'react'
import styled from 'styled-components'
import { override } from '@pubsweet/ui-toolkit'
import { useModal } from '@pubsweet/ui/src/molecules/modal'
import { IconButton, Button } from '@pubsweet/ui'
import query from './graphql/queries'
import { Table } from './Datatable'

import { Modal, ModalBody, ModalFooter, ModalHeader } from '../../components'
import useApplyMenu from '../../common/useApplyMenu'

const Root = styled.div`
  display: flex;
  ${override('ui.Organization')};
`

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
    width: '50',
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
]

// eslint-disable-next-line react/prop-types
const HooksComponent = ({ hideModal }) => {
  const customLogic = () => {
    hideModal()
  }

  return (
    <Modal role="dialog">
      <ModalHeader hideModal={hideModal}>New Organization</ModalHeader>
      <ModalBody>
        <input />
      </ModalBody>
      <ModalFooter>
        <Button onClick={customLogic} primary>
          Save
        </Button>
      </ModalFooter>
    </Modal>
  )
}

const AdminPage = () => {
  const ctx = useModal({ component: HooksComponent })

  useApplyMenu([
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
