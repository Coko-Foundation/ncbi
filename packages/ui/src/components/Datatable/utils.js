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

// eslint-disable-next-line react/prop-types
export const CountCell = ({ cellData }) => (
  <div>
    <Icon color="green" name="mail">
      user
    </Icon>
    {cellData}
  </div>
)
