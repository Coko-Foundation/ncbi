/* eslint-disable react/prop-types */
/* eslint-disable react/react-in-jsx-scope */
import React from 'react'

import axios from 'axios'
import { Icon } from '@pubsweet/ui'
// eslint-disable-next-line import/prefer-default-export
export const getRows = (page, filter = '', status = '') =>
  axios.post('https://rickandmortyapi.com/graphql', {
    operationName: null,
    query: `{  characters(page: ${page}, filter: {gender: "${filter}", status : "${status}"}) {    info {      count      pages      next      prev    }    results {      id      name      gender      status    }  }}`,
    startIndex: 1,
    variables: {},
  })

export const CountCell = ({ cellData }) => (
  <div>
    <Icon color="green" name="mail">
      user
    </Icon>
    {cellData}
  </div>
)

export const Actions = ({ cellData }) => (
  <div>
    <Icon color="grey" name="edit" recordId={cellData}>
      edit
    </Icon>
    <Icon color="grey" name="delete" recordId={cellData}>
      trash
    </Icon>
  </div>
)
