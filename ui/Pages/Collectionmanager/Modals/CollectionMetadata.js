/* eslint-disable react/prop-types */
import React, { useState, useRef } from 'react'
// import { useMutation } from '@apollo/client'
import styled from 'styled-components'
import { Action as ActionButton, ErrorText } from '@pubsweet/ui'
import { th, darken } from '@pubsweet/ui-toolkit'
import { omit } from 'lodash'
import {
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
  DragAndDrop,
  Button,
} from '../../../components'

import { CollectionMetadataTabs } from '../Tabs'

// import query from '../graphql'

const CollectionTitle = styled.span`
  color: ${darken('colorPrimary', 0.5)};
  font-family: ${th('fontInterface')};
`

const Root = styled.div`
  display: flex;
  font-family: ${th('fontInterface')};
  width: 100%;
`

export default ({ collection }) => {
  const [modalIsOpen, setIsOpen] = useState(false)
  const modalRef = useRef(null)
  // const [updateCollectionMetadata] = useMutation(query.UPDATE_COLLECTION, {})
  return (
    <Root>
      <ActionButton
        data-test-id="collectionMetadata"
        onClick={e => {
          setIsOpen(true)
        }}
      >
        Metadata
      </ActionButton>
      <Modal fullSize isOpen={modalIsOpen}>
        <ModalHeader hideModal={() => setIsOpen(false)}>
          Metadata: <CollectionTitle>{collection.title}</CollectionTitle>
        </ModalHeader>
        <ModalBody noPadding>
          <ErrorText>
            Attention: This form is not functional yet, you can only see the UI
          </ErrorText>
          <DragAndDrop>
            <CollectionMetadataTabs
              collection={collection}
              modalFormRef={modalRef}
            />
          </DragAndDrop>
        </ModalBody>
        <ModalFooter borderTop>
          <Button
            color={th('colorPrimary')}
            data-test-id="save-collection-metadata"
            disabled
            onClick={async () => {
              const formData = await modalRef.current.triggerSave()

              formData.metadata.author = formData.metadata.author.map(item =>
                omit(item, ['__typename', 'id']),
              )

              formData.metadata.editor = formData.metadata.editor.map(item =>
                omit(item, ['__typename', 'id']),
              )

              if (formData) {
                // updateCollectionMetadata({
                //   update: (store, { data: { updateCollection } }) => {},
                //   variables: { id: collection.id, input: formData },
                // })
                setIsOpen(false)
                Object.assign(collection.settings || {}, formData.settings)
              }
            }}
            outline
            status="primary"
          >
            Save
          </Button>

          <Button
            color={th('colorPrimary')}
            data-test-id="cancel-collection-metadata"
            onClick={() => setIsOpen(false)}
            outlined
            size="small"
          >
            Cancel
          </Button>
        </ModalFooter>
      </Modal>
    </Root>
  )
}
