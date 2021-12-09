import React, { useState, useRef, useContext } from 'react'
import PropTypes from 'prop-types'
import styled from 'styled-components'

import { th, darken } from '@pubsweet/ui-toolkit'

import {
  Button,
  ButtonGroup,
  DragAndDrop,
  FixedLoader,
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
} from '../../../components'
import CollectionMetaForm from '../Form/CollectionMetaForm'
import ConstantsContext from '../../../../app/constantsContext'
import DisplayInlineEditor from '../../../components/wax/DisplayInlneEditor'

const CollectionTitle = styled.span`
  color: ${darken('colorPrimary', 0.5)};
  font-family: ${th('fontInterface')};
`

const CollectionMetadata = props => {
  const { data, loading, isFundedCollection, isSaving, update } = props

  const [modalIsOpen, setIsOpen] = useState(false)
  const { s } = useContext(ConstantsContext)
  const formRef = useRef(null)

  const handleSubmit = async () => {
    formRef.current.handleSubmit()
  }

  const toggleModal = () => setIsOpen(!modalIsOpen)

  return (
    <>
      <Button
        data-test-id="collectionMetadata"
        onClick={toggleModal}
        outlined
        status="primary"
      >
        {s('form.metadata')}
      </Button>

      <Modal fullSize isOpen={modalIsOpen} onClose={toggleModal}>
        <ModalHeader hideModal={toggleModal}>
          Metadata:{' '}
          <CollectionTitle>
            <DisplayInlineEditor content={data.title} />
          </CollectionTitle>
        </ModalHeader>

        <ModalBody noPadding>
          <DragAndDrop>
            <CollectionMetaForm
              initialFormValues={data}
              innerRef={formRef}
              isFundedCollection={isFundedCollection}
              isSaving={isSaving}
              onSubmit={update}
            />
          </DragAndDrop>
        </ModalBody>

        <ModalFooter>
          <ButtonGroup>
            <Button
              color={th('colorPrimary')}
              data-test-id="save-collection-metadata"
              disabled={isSaving}
              loading={isSaving}
              onClick={handleSubmit}
              outline
              status="primary"
            >
              {loading ? s('form.saving') : s('form.save')}
            </Button>

            <Button
              color={th('colorPrimary')}
              data-test-id="cancel-collection-metadata"
              onClick={() => setIsOpen(false)}
              outlined
              size="small"
            >
              {loading ? s('form.close') : s('form.cancel')}
            </Button>
          </ButtonGroup>
        </ModalFooter>
      </Modal>

      {loading && <FixedLoader title={s('form.savingCollectionMeta')} />}
    </>
  )
}

CollectionMetadata.propTypes = {
  /* eslint-disable-next-line react/forbid-prop-types */
  data: PropTypes.object,
  loading: PropTypes.bool,
  isFundedCollection: PropTypes.bool,
  isSaving: PropTypes.bool,
  update: PropTypes.func.isRequired,
}

CollectionMetadata.defaultProps = {
  data: {},
  isFundedCollection: false,
  loading: false,
  isSaving: false,
}

export default CollectionMetadata
