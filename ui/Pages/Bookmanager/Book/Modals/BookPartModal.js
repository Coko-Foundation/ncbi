/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable camelcase */
/* eslint-disable react/prop-types */

import React, { useRef } from 'react'
import { useMutation } from '@apollo/client'
import styled from 'styled-components'
// import { getOperationName } from '@apollo/client/utilities'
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

export default ({
  book,
  modalIsOpen,
  onSkipEntriesChange,
  pageSize,
  section,
  setIsOpen,
  values = {},
}) => {
  const modalRef = useRef(null)
  const [addPart, { loading: loadingAddPart }] = useMutation(query.NEW_PART, {})

  const [updateBookComponent, { loading: loadingUpdateBookComp }] = useMutation(
    query.UPDATE_BOOK_COMPONENT,
  )

  const handleSubmit = async formData => {
    if (formData) {
      if (values.id) {
        const input = {
          id: values.id,
          title: formData.name,
          content: formData.content,
          metadata: formData.metadata.editor,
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
        onSkipEntriesChange(0)

        addPart({
          refetchQueries: [
            // { query: query.GET_BOOK_USERS, variables: { id: book.id } },
            {
              query: query.GET_BOOK,
              variables: {
                id: book.id,
                divisionLabel: [section],
                skip: 0,
                take: pageSize,
              },
            },
          ],
          variables: { id: book.id, input: formData },
        }).catch(res => {
          console.error(res)

          Notification({
            message: 'Could not add part',
            type: 'danger',
            title: 'Error',
          })
        })
      }

      setIsOpen(false)
      Object.assign(book.settings, formData.settings)
    }
  }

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
              handleSubmit={handleSubmit}
              // showContent={book.settings.toc.add_body_to_parts}
              innerRef={modalRef}
              showContent={false}
              values={{ title: '', metadata: { editor: [] } }}
            />
          </DragAndDrop>
        </ModalBody>
        <ModalFooter>
          <Button
            data-test-id="save-book-metadata"
            disabled={loadingAddPart || loadingUpdateBookComp}
            onClick={async () => {
              await modalRef.current.handleSubmit()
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
