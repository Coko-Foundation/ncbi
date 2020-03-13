/* eslint-disable react/prop-types */
/* eslint-disable react/react-in-jsx-scope */
import React from 'react'
import styled from 'styled-components'

import axios from 'axios'
import { Icon as UIIcon } from '@pubsweet/ui'

const Icon = styled(UIIcon)`
  background: #eee;
`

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
    <Icon color="dark-green" name="mail">
      user
    </Icon>
    {cellData}
  </div>
)

export const Actions = ({ cellData }) => <Icon color="grey">edit</Icon>
