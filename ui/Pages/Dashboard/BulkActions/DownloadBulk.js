/* eslint-disable no-debugger */
/* eslint-disable react/prop-types */
import React from 'react'

import { IconButton } from '../../../components'

export default ({ selectedRows, setSelectedRows }) => (
  <div data-test-id="download-bulk">
    <IconButton icon="download"> Download</IconButton>
  </div>
)
