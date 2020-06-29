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

const UsersTable = ({
  data,
  // teams,
  checkboxColumn,
  setSelectedRows,
  selectedRows,
  setFieldValue,
  errors,
}) => {
  // const editorId = teams.find(x => x.role === 'editor').id
  // console.log(teams)
  // teams.map(item => (item.isFixed = item.id === editorId))

  const columns = [
    {
      dataKey: 'username',
      disableSort: true,
      label: 'username',
      dynamicHeight: true,
    },
    {
      cellRenderer: () => ({ ...params }) => {
        return (
          <>
            <UiField
              component={RolesInput}
              isMulti
              name="Roles"
              onChange={selected => {
                // console.log('tmb', selected)
                // console.log(' Team row================', params.rowData)
                const { id } = params.rowData
                const selectedIndex = data.findIndex(dt => dt.id === id)

                const teamMembers = data.map(tmb => ({
                  ...tmb,
                }))

                //   tmb.teams.map(tId => ({
                //     ...tmb,
                //     teamId: tId,data
                //   })),
                // )

                // const userTeams = data.teams.map(role => ({
                //   value: role.id,
                //   label: role.name,
                //   isFixed: role.role === 'editor',
                //   role: role.role,
                // }))

                console.log('tmb', selected, teamMembers[selectedIndex])

                const teams = (selected || []).map(sel => ({
                  id: sel,
                  value: sel.value,
                  role: sel.role,
                  name: sel.name,
                }))

                // console.log(teamMembers, selectedIndex)
                teamMembers[selectedIndex].teams = {
                  ...teams,
                }
                setFieldValue(`teamMembers`, [...flatten(teamMembers)])

                // if (selected) {
                //   teamMembers[selectedIndex] = (selected || []).map(sel => ({
                //     ...params.rowData,
                //     teamId: sel.value,
                //   }))
                // }
              }}
              options={params.rowData.possibleTeams}
              placeholder="Roles"
              value={params.cellData.map(data => ({
                value: data.value,
                label: data.label,
                isFixed: data.role === 'editor',
              }))}
            />
            <ErrorMessage name={`${params.rowData.id}.roles`} />
          </>
        )
      },
      dynamicHeight: true,
      dataKey: 'userTeams',
      disableSort: true,
      label: 'Roles',
    },
    {
      cellRenderer: () => ({ ...params }) => {
        const isDisabled =
          params.rowData.userTeams.findIndex(x => x.role === 'editor') !== -1

        return (
          <IconButton
            disabled={isDisabled}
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
