/* eslint-disable react/prop-types */
import React from 'react'
import { Confirm } from '../../../../components'

const UpdateConfirmation = (confirmAction, agreementStatus) => ({
  hideModal,
}) => {
  const customLogic = () => {
    confirmAction(agreementStatus)
    hideModal()
  }
  return (
    <Confirm
      confirmAction={customLogic}
      hideModal={hideModal}
      title="Are you sure you want to update these organizations? "
    />
  )
}
export default UpdateConfirmation
