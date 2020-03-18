/* eslint-disable react/prop-types */
import React from 'react'
import { Information } from '../../../../components'

const SelectInformation = ({ hideModal }) => (
  <Information
    hideModal={hideModal}
    title="Select at least one record"
    type="warning"
  />
)

export default SelectInformation
