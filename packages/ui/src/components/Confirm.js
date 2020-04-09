/* eslint-disable sort-keys */
import React from 'react'
import styled from 'styled-components'
import PropTypes from 'prop-types'
// import { th } from '@pubsweet/ui-toolkit'
import { Button } from '@pubsweet/ui'

import { Modal, ModalBody, ModalHeader, ModalFooter } from '../index'

const Center = styled.div`
  text-align: center;
`
const ButtonRight = styled(Button)`
  margin-left: auto;
`

const Confirm = ({
  title,
  description,
  confirmAction,
  hideModal,
  confirmText,
  cancelText,
}) => (
  <Modal role="dialog" width="500px">
    <ModalHeader hideModal={hideModal} />
    <ModalBody>
      <Center>
        <h4>{title}</h4>
        <div>{description}</div>
      </Center>
    </ModalBody>

    <ModalFooter>
      <Button
        onClick={confirmAction}
        primary
        data-test-id="confirmation-confirm"
      >
        {confirmText}
      </Button>
      <ButtonRight
        onClick={hideModal}
        secondary
        data-test-id="confirmation-cancel"
      >
        {cancelText}
      </ButtonRight>
    </ModalFooter>
  </Modal>
)

Confirm.propTypes = {
  title: PropTypes.node,
  description: PropTypes.node,
  confirmAction: PropTypes.func.isRequired,
  hideModal: PropTypes.func.isRequired,
  confirmText: PropTypes.node,
  cancelText: PropTypes.node,
}

Confirm.defaultProps = {
  title: 'Are you sure ?',
  description: null,
  confirmText: 'Yes',
  cancelText: 'Cancel',
}

export default Confirm
