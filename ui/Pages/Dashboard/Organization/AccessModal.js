/* eslint-disable react/prop-types */
import React, { useContext, useRef } from 'react'
import PropTypes from 'prop-types'
import { TwoColumnLayout } from '@pubsweet/ui'

import {
  IconButton,
  Modal,
  ModalBody,
  ModalHeader,
  ModalFooter,
} from '../../../components'
import AccessForm from './AccessForm'
import ConstantsContext from '../../../../app/constantsContext'

const AccessOrganization = ({
  title,
  confirmAction,
  setIsOpen,
  modalIsOpen,
  hideModal,
  type,
  funderNotes,
}) => {
  const modalRef = useRef(null)
  const { s } = useContext(ConstantsContext)

  return (
    <Modal fullSize isOpen={modalIsOpen} role="dialog">
      <ModalHeader hideModal={hideModal}>{title}</ModalHeader>
      <ModalBody>
        <TwoColumnLayout>
          <AccessForm formikFormRef={modalRef} funderNotes={funderNotes} />
        </TwoColumnLayout>
      </ModalBody>

      <ModalFooter>
        <IconButton
          data-test-id="request-access"
          onClick={async () => {
            // TODO: request access functionality
            // const data = await modalRef.current.triggerSave()
            // if (data) {
            // createOrg({
            //   refetchQueries: [getOperationName(query.GET_ORGANISATIONS)],
            //   variables: { input: data },
            // })
            setIsOpen(false)
            // }
          }}
          primary
        >
          {s('form.save')}
        </IconButton>

        <IconButton
          data-test-id="cancel-request-access"
          onClick={() => setIsOpen(false)}
        >
          {s('form.cancel')}
        </IconButton>
      </ModalFooter>
    </Modal>
  )
}

AccessOrganization.propTypes = {
  hideModal: PropTypes.func.isRequired,
  funderNotes: PropTypes.node,
  modalIsOpen: PropTypes.bool,
  title: PropTypes.node,
}

AccessOrganization.defaultProps = {
  funderNotes: '',
  modalIsOpen: false,
  title: 'Organization access',
}

export default AccessOrganization
