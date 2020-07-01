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
import { ErrorText, IconButton } from '@pubsweet/ui'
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
const refactorTeams = teamsArray =>
  teamsArray.map(role => ({
    value: role.id,
    label: role.name,
    isFixed: role.name === 'Editor',
    role: role.role,
    ...role,
  }))
const orderOptions = options =>
  options.filter(v => v.isFixed).concat(options.filter(v => !v.isFixed))

const UsersTable = ({
  data,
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
              const teamMembers = data.map(tmb => ({
                ...tmb,
              }))

              params.rowData.teams = selected
              params.rowData.userTeams = refactorTeams(selected)
              teamMembers[selectedIndex] = params.rowData

              setFieldValue(`teamMembers`, [...flatten(teamMembers)])
            }}
            options={orderOptions(params.rowData.possibleTeams)}
            placeholder="Roles"
            value={orderOptions(
              params.cellData.map(data => ({
                value: data.value,
                label: data.label,
                isFixed: data.role === 'editor',
              })),
            )}
          />
          <ErrorMessage name={`${params.rowData.id}.roles`} />
        </>
      ),
      dynamicHeight: true,
      dataKey: 'userTeams',
      disableSort: true,
      label: 'Roles',
    },
    {
      cellRenderer: () => ({ ...params }) => {
        const isDisabled =
          params.rowData.userTeams.findIndex(
            x => x.role === 'editor' || x.name === 'Editor',
          ) !== -1

        return (
          <IconButton
            disabled={isDisabled}
            onClick={() => {
              if (!isDisabled) {
                const teamMembers = data.map(tmb => ({
                  ...tmb,
                }))
                teamMembers.splice(params.rowIndex, 1)
                setFieldValue('teamMembers', teamMembers)
              }
            }}
            icon="trash-2"
            {...params}
            color={isDisabled ? 'grey' : 'red'}
            title={isDisabled ? 'Can`t delete editors' : ''}
          />
        )
      },
      dataKey: 'username',
      disableSort: true,
      label: '',
      width: 300,
    },
  ]

  return (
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
  )
}

export default UsersTable
