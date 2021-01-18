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
// import { Field, getIn } from 'formik'
// import { ErrorText } from '@pubsweet/ui'
// import { th } from '@pubsweet/ui-toolkit'
import { TableLocalData } from '../../../components/Datatable'
import { IconButton } from '../../../components'
//#region Styles
const Root = styled.div`
  display: flex;
`
//#endregion

const UsersTable = ({
  data,
  checkboxColumn,
  setSelectedRows,
  selectedRows,
  setFieldValue,
}) => {
  const columns = [
    {
      dataKey: 'username',
      disableSort: true,
      label: '',
      dynamicHeight: true,
    },
    {
      cellRenderer: () => ({ ...params }) => (
        <IconButton
          icon="trash-2"
          onClick={() => {
            // const teamMembers =
            //   data?.map(tmb =>
            //     tmb.teamId.map(tId => ({
            //       ...tmb,
            //       teamId: tId,
            //     })),
            //   ) || []
            // teamMembers && teamMembers.splice(params.rowIndex, 1)
            // setFieldValue(`teamMembers`, [...flatten(teamMembers)])
          }}
          {...params}
          color="red"
          danger
          outlined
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
          columns={columns}
          dataTable={[{ username: 'danjela', id: 1 }]}
          key="userstableCollection"
          noDataMessage="No users found"
          // onColumnClick={props => {
          //   if (props.dataKey === 'id' || props.dataKey === 'teamId')
          //     props.event.stopPropagation()
          // }}
          // onRowClick={() => {}}
          // selectedRows={selectedRows}
          // setSelectedRows={setSelectedRows}
        />
      </Root>
    </>
  )
}

export default UsersTable
