/* eslint-disable no-param-reassign */
/* eslint-disable react/prop-types */
import React, { useState, useRef } from 'react'
import styled from 'styled-components'
import { Action as ActionButton } from '@pubsweet/ui'
import { th, darken } from '@pubsweet/ui-toolkit'
import { omit, cloneDeep } from 'lodash'
import { useMutation } from '@apollo/client'
import {
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
  DragAndDrop,
  Button,
  Notification,
  FixedLoader,
} from '../../../components'
import query from '../graphql'

import { CollectionMetadataTabs } from '../Tabs'

const CollectionTitle = styled.span`
  color: ${darken('colorPrimary', 0.5)};
  font-family: ${th('fontInterface')};
`

const Root = styled.div`
  font-family: ${th('fontInterface')};
  width: 100%;
`

export default ({ collection }) => {
  const [modalIsOpen, setIsOpen] = useState(false)

  const [collectionData, setcollectionData] = useState(cloneDeep(collection))

  if (!collection.metadata.notes) collectionData.metadata.notes = []
  if (!collection.metadata.author) collectionData.metadata.author = []
  if (!collection.metadata.editor) collectionData.metadata.editor = []

  const modalRef = useRef(null)

  const [updateCollectionMeta, { loading }] = useMutation(
    query.UPDATE_COLLECTION,
    {},
  )

  const submitMetadata = async () => {
    const formData = await modalRef.current.triggerSave()

    const submitData = cloneDeep(formData)

    submitData.metadata.author = formData.metadata.author.map(item =>
      omit(item, ['__typename', 'id']),
    )

    submitData.metadata.editor = formData.metadata.editor.map(item =>
      omit(item, ['__typename', 'id']),
    )

    if (submitData) {
      updateCollectionMeta({
        update: (store, { data: { updateCollection } }) => {
          const data = store.readQuery({
            query: query.GET_COLLECTION,
            variables: {
              id: collection.id,
            },
          })

          const updatedDAta = { getCollection: {} }

          updatedDAta.getCollection = {
            ...data.getCollection,
            updateCollection,
          }

          // Write our data back to the cache.
          store.writeQuery({
            data: updatedDAta,
            query: query.GET_COLLECTION,
            variables: {
              id: collection.id,
            },
          })
        },
        variables: {
          id: collectionData.id,
          input: omit(submitData, [
            'id',
            'books',
            'organisation',
            'settings',
            'updated',
            'workflow',
          ]),
        },
      })
        .then(res => {
          setIsOpen(false)

          Notification({
            type: 'success',
            message: 'Metadata were updated successfully',
          })
        })
        .catch(res => {
          Notification({
            type: 'danger',
            message: 'Metadata could not be saved',
          })
        })
    }
  }

  return (
    <Root>
      <ActionButton
        data-test-id="collectionMetadata"
        onClick={e => {
          setIsOpen(true)
        }}
        outline
      >
        Metadata
      </ActionButton>
      <Modal fullSize isOpen={modalIsOpen}>
        <ModalHeader hideModal={() => setIsOpen(false)}>
          Metadata: <CollectionTitle>{collection.title}</CollectionTitle>
        </ModalHeader>
        <ModalBody noPadding>
          <DragAndDrop>
            <CollectionMetadataTabs
              collection={collectionData}
              modalFormRef={modalRef}
              setcollectionData={setcollectionData}
            />
          </DragAndDrop>
        </ModalBody>
        <ModalFooter borderTop>
          <Button
            color={th('colorPrimary')}
            data-test-id="save-collection-metadata"
            disabled={loading}
            onClick={submitMetadata}
            outline
            status="primary"
          >
            {loading ? 'Saving...' : 'Save'}
          </Button>

          <Button
            color={th('colorPrimary')}
            data-test-id="cancel-collection-metadata"
            onClick={() => setIsOpen(false)}
            outlined
            size="small"
          >
            {loading ? 'Close' : 'Cancel'}
          </Button>
        </ModalFooter>
      </Modal>
      {loading && <FixedLoader title="Saving collection metadata..." />}
    </Root>
  )
}
