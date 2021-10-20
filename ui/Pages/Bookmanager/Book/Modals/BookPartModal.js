/* eslint-disable react/no-danger */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable camelcase */
/* eslint-disable react/prop-types */

import React, { useRef } from 'react'
import { useMutation } from '@apollo/client'
import styled from 'styled-components'
import { omit } from 'lodash'
import { getOperationName } from '@apollo/client/utilities'
import { th, darken } from '@pubsweet/ui-toolkit'
import {
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
  DragAndDrop,
  Button,
  FixedLoader,
} from '../../../../components'
import { FormBookPart } from '../Form'

import query from '../../graphql'

const BookTitle = styled.span`
  color: ${darken('colorPrimary', 0.1)};
  font-family: ${th('fontInterface')};
`

export default ({ book, modalIsOpen, setIsOpen, values = {} }) => {
  const modalRef = useRef(null)
  const [addPart, { loading: loadingAddPart }] = useMutation(query.NEW_PART, {})

  const [updateBookComponent, { loading: loadingUpdateBookComp }] = useMutation(
    query.UPDATE_BOOK_COMPONENT,
  )

  return (
    <>
      <Modal isOpen={modalIsOpen}>
        <ModalHeader hideModal={() => setIsOpen(false)}>
          {values.title ? (
            'Modify part'
          ) : (
            <>
              Add new part
              <BookTitle> {book.title}</BookTitle>
            </>
          )}
        </ModalHeader>
        <ModalBody>
          <DragAndDrop>
            <FormBookPart
              formikFormRef={modalRef}
              showContent={book.settings.toc.add_body_to_parts}
              values={values}
            />
          </DragAndDrop>
        </ModalBody>
        <ModalFooter>
          <Button
            data-test-id="save-book-metadata"
            disabled={loadingAddPart || loadingUpdateBookComp}
            onClick={async () => {
              const formData = await modalRef.current.triggerSave()

              formData.metadata.editor = formData.metadata.editor.map(item =>
                omit(item, ['__typename', 'id']),
              )

              if (formData) {
                if (values.id) {
                  const input = {
                    id: values.id,
                    title: formData.name,
                    abstract: formData.content,
                    metadata: {
                      author: formData.metadata.editor,
                    },
                  }

                  await updateBookComponent({
                    variables: {
                      id: values.id,
                      input,
                    },
                  }).catch(res => {
                    console.error(res)

                    Notification({
                      message: 'Could not update',
                      type: 'danger',
                      title: 'Error',
                    })
                  })
                } else {
                  addPart({
                    refetchQueries: [getOperationName(query.GET_BOOK_USERS)],
                    variables: { id: book.id, input: formData },
                  }).catch(res => {
                    console.error(res)

                    Notification({
                      message: 'Could not update',
                      type: 'danger',
                      title: 'Error',
                    })
                  })
                }

                setIsOpen(false)
                Object.assign(book.settings, formData.settings)
              }
            }}
            status="primary"
          >
            {loadingAddPart || loadingUpdateBookComp ? 'Saving...' : 'Save'}
          </Button>
          <Button
            data-test-id="cancel-book-metadata"
            onClick={() => setIsOpen(false)}
            outlined
            status="primary"
          >
            {loadingAddPart || loadingUpdateBookComp ? 'Close...' : 'Cancel'}
          </Button>
        </ModalFooter>
      </Modal>
      {loadingAddPart && <FixedLoader title="Saving new part..." />}
      {loadingUpdateBookComp && <FixedLoader title="Updating book component" />}
    </>
  )
}
