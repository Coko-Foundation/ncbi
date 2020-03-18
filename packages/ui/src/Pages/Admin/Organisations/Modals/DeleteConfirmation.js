/* eslint-disable react/prop-types */
import React from 'react'
import { Confirm } from '../../../../components'

const DeleteConfirmation = confirmAction => ({ hideModal }) => {
  const customLogic = () => {
    confirmAction()
    hideModal()
  }
  return (
    <Confirm
      confirmAction={customLogic}
      description="This action can't be reversed"
      hideModal={hideModal}
      title="Are you sure you want to delete these organizations? "
    />
  )
}

export default DeleteConfirmation
