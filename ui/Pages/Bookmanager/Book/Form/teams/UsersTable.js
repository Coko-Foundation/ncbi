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
import { Field, getIn } from 'formik'
import { ErrorText } from '@pubsweet/ui'
import { th } from '@pubsweet/ui-toolkit'
import { CellMeasurerCache } from 'react-virtualized'
import RolesInput from './RolesInput'
import { Button } from '../../../../../components'
import { TableLocalData } from '../../../../../components/Datatable'

//#region Styles
const Root = styled.div`
  display: flex;
`

const UiField = styled(Field)`
  width: 90%;
  height: calc(${th('gridUnit')} * 4);
`

const UiErrorText = styled(ErrorText)`
  padding-top: 5px;
`

//#endregion

const ErrorMessage = ({ name }) => (
  <Field
    component={({ form }) => {
      const error = getIn(form.errors, name)
      return error ? <UiErrorText>{error}</UiErrorText> : null
    }}
    name={name}
  />
)

const UsersTable = ({
  data,
  teams,
  checkboxColumn,
  setSelectedRows,
  selectedRows,
  setFieldValue,
  errors,
}) => {
  const columns = [
    {
      dataKey: 'username',
      disableSort: true,
      label: 'username',
      dynamicHeight: true,
    },
    {
      cellRenderer: () => ({ ...params }) => (
        <>
          <UiField
            component={RolesInput}
            isMulti
            name="Roles"
            onChange={selected => {
              const { id } = params.rowData
              const selectedIndex = data.findIndex(dt => dt.id === id)
              const teamMembers = data.map(tmb =>
                tmb.teamId.map(tId => ({
                  ...tmb,
                  teamId: tId,
                })),
              )

              teamMembers[selectedIndex] = [
                {
                  ...params.rowData,
                  teamId: null,
                },
              ]

              if (selected) {
                teamMembers[selectedIndex] = (selected || []).map(sel => ({
                  ...params.rowData,
                  teamId: sel.value,
                }))
              }

              setFieldValue(`teamMembers`, [...flatten(teamMembers)])
            }}
            options={teams.map(({ id, name }) => ({
              value: id,
              label: name,
            }))}
            placeholder="Roles"
            value={
              params.cellData.every(element => !!element)
                ? params.cellData.map(data => ({
                    value: data,
                    label: (teams.find(tm => tm.id === data) || {}).name,
                  }))
                : null
            }
          />
          <ErrorMessage name={`${params.rowData.id}.roles`} />
        </>
      ),
      dynamicHeight: true,
      dataKey: 'teamId',
      disableSort: true,
      label: 'Roles',
      width: '400px',
    },
    {
      cellRenderer: () => ({ ...params }) => (
        <Button
          icon="trash-2"
          onClick={() => {
            const teamMembers = data.map(tmb =>
              tmb.teamId.map(tId => ({
                ...tmb,
                teamId: tId,
              })),
            )
            teamMembers.splice(params.rowIndex, 1)
            setFieldValue(`teamMembers`, [...flatten(teamMembers)])
          }}
          {...params}
          outlined
          status="danger"
        />
      ),
      dataKey: 'teamId',
      disableSort: true,
      label: '',
      width: 200,
    },
  ]

  return (
    <>
      <Root>
        <TableLocalData
          columns={[checkboxColumn].concat(columns)}
          dataTable={data || []}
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
