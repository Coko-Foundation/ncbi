/* eslint-disable no-param-reassign */
/* eslint-disable no-shadow */
/* eslint-disable spaced-comment */
/* eslint-disable no-unused-vars */
/* eslint-disable no-debugger */
/* eslint-disable react/prop-types */
/* eslint-disable sort-keys */
import React, { useState } from 'react'
import { flatten } from 'lodash'
import styled from 'styled-components'
import { Field, ErrorMessage } from 'formik'
import { Icon, TextField as uiTextField } from '@pubsweet/ui'
import { th } from '@pubsweet/ui-toolkit'
import { CellMeasurerCache } from 'react-virtualized'
import RolesInput from './RolesInput'
import { TableLocalData } from '../../../../components/Datatable'

//#region Styles
const Root = styled.div`
  display: flex;
`

const UiField = styled(Field)`
  width: 90%;
  height: calc(${th('gridUnit')} * 4);
`

// const StyledTableLocalData = styled(TableLocalData)`
//   width: 800px;
// `

//#endregion

const cache = new CellMeasurerCache({
  fixedWidth: true,
  minHeight: 40,
})

const UsersTable = ({
  data,
  teams,
  checkboxColumn,
  setSelectedRows,
  selectedRows,
  setFieldValue,
  values,
  setUsers,
}) => {
  const columns = [
    {
      dataKey: 'username',
      disableSort: true,
      label: 'username',
    },
    {
      cellRenderer: () => ({ ...params }) => (
        <UiField
          component={RolesInput}
          isMulti
          name="Roles"
          onChange={selected => {
            const { id } = params.rowData
            const teamMembers = data
              .filter(dt => dt.id !== id)
              .map(tmb =>
                tmb.teamId.map(tId => ({
                  ...tmb,
                  teamId: tId,
                })),
              )

            const updatedMembers = (selected || []).map(sel => ({
              ...params.rowData,
              teamId: sel.value,
            }))

            setFieldValue(`teamMembers`, [
              ...flatten(teamMembers),
              ...updatedMembers,
            ])
          }}
          options={teams.map(({ id, name }) => ({
            value: id,
            label: name,
          }))}
          placeholder="Roles"
          value={params.cellData.map(data => ({
            value: data,
            label: teams.find(tm => tm.id === data).name,
          }))}
        />
      ),
      dynamicHeight: true,
      dataKey: 'teamId',
      disableSort: true,
      label: 'Roles',
    },
  ]

  return (
    <>
      <Root>
        <TableLocalData
          columns={[checkboxColumn].concat(columns)}
          dataTable={data || []}
          deferredMeasurementCache={cache}
          key="usersPage"
          noDataMessage="No users found"
          onColumnClick={props => {
            if (props.dataKey === 'id' || props.dataKey === 'teamId')
              props.event.stopPropagation()
          }}
          onRowClick={() => {}}
          selectedRows={selectedRows}
          setSelectedRows={setSelectedRows}
        />
      </Root>
    </>
  )
}

export default UsersTable
