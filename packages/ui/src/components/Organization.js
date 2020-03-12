/* eslint-disable no-unused-vars */
import React from 'react'
import Datatable from './Datatable/Table'
// import styled from 'styled-components'

/**
 * A component that can display a list of items under a header.
 * Often useful in dashboards, but not limited to them.
 */

const columns = [
  {
    cellRenderer: null,
    dataKey: 'id',
    disableSort: true,
    headerRenderer: '',
    label: 'Id',
    width: 250,
  },
  {
    cellRenderer: null,
    dataKey: 'name',
    disableSort: true,
    headerRenderer: '',
    label: 'Name',
    width: 250,
  },
  {
    cellRenderer: null,
    dataKey: 'gender',
    disableSort: true,
    headerRenderer: '',
    label: 'Gender',
    width: 250,
  },
]

const OrganizationList = () => (
  <>
    <Datatable columns={columns} />
  </>
)

export default OrganizationList
