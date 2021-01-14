/* eslint-disable no-debugger */
/* eslint-disable react/prop-types */
import React from 'react'
import { IconButton } from '../../../components'

export default ({ selectedRows, setSelectedRows }) => (
  <div>
    <IconButton data-test-id="readytopublish-bulk" secondary>
      {' '}
      Ready to publish
    </IconButton>
  </div>
)
