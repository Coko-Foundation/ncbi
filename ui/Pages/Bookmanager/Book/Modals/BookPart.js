/* eslint-disable react/no-danger */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable camelcase */
/* eslint-disable no-debugger */
/* eslint-disable prettier/prettier */
/* eslint-disable react/prop-types */
/* stylelint-disable property-no-vendor-prefix */
import React, { useState, useRef } from 'react'
import { useMutation } from '@apollo/client'
import styled from 'styled-components'
import { omit } from 'lodash'
import cloneDeep from 'lodash/cloneDeep'
import { Button } from '@pubsweet/ui'
import { th, darken } from '@pubsweet/ui-toolkit'
import {
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
  DragAndDrop,
  IconButton,
} from '../../../../components'
import { FormBookPart } from '../Form'

import query from '../../graphql'

const BookTitle = styled.span`
  color: ${darken('colorPrimary', 0.1)};
  font-family: ${th('fontInterface')};
`
const Root = styled.div`
  font-family: ${th('fontInterface')};
`

export default ({ book, values = {} }) => {
  const [modalIsOpen, setIsOpen] = useState(false)
  const modalRef = useRef(null)
  const [addPart] = useMutation(query.NEW_PART, {})
  const [updateBookComponent] = useMutation(query.UPDATE_BOOK_COMPONENT)

  return (
    <>
      {values.title ? (
        // eslint-disable-next-line jsx-a11y/click-events-have-key-events
        <>
          {' '}
          <span
            dangerouslySetInnerHTML={{ __html: values.title || '' }}
            data-test-id="addBookPart"
            data-test-modify={values.title}
            onClick={() => {
              setIsOpen(true)
            }}
          />
          <strong style={{ color: 'red' }}>{values.id.substring(0, 4)}</strong>{' '}
        </>
      ) : (
        <IconButton
          data-test-id="addBookPart"
          icon="plus"
          onClick={e => {
            setIsOpen(true)
          }}
          primary
          size="small"
        >
          Add Part
        </IconButton>
      )}
      <Root>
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
                showContent={book.settings.add_body_to_parts}
                values={values}
              />
            </DragAndDrop>
          </ModalBody>
          <ModalFooter>
            <Button
              data-test-id="save-book-metadata"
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
                    })
                  } else {
                    addPart({
                      update: (store, { data: { addBookComponent } }) => {
                        // eslint-disable-next-line no-param-reassign
                        addBookComponent.bookComponents = []
                        // Read the data from our cache for this query.
                        const data = cloneDeep(
                          store.readQuery({
                            query: query.GET_BOOK_USERS,
                            variables: {
                              id: book.id,
                              input: {
                                skip: 0,
                                sort: {
                                  direction: 'asc',
                                  field: ['username'],
                                },
                                take: 10,
                              },
                            },
                          }),
                        )
                        data.getBook.parts.push(addBookComponent)
                        data.getBook.bookComponents.push(addBookComponent)
                        store.writeQuery({
                          data,
                          query: query.GET_BOOK_USERS,
                          variables: {
                            id: book.id,
                            input: {
                              skip: 0,
                              sort: { direction: 'asc', field: ['username'] },
                              take: 10,
                            },
                          },
                        })
                      },
                      variables: { id: book.id, input: formData },
                    })
                  }
                  setIsOpen(false)
                  Object.assign(book.settings, formData.settings)
                }
              }}
              primary
            >
              Save
            </Button>
            <Button
              color={th('colorPrimary')}
              data-test-id="cancel-book-metadata"
              onClick={() => setIsOpen(false)}
              outline
              size="small"
            >
              Cancel
            </Button>
          </ModalFooter>
        </Modal>
      </Root>
    </>
  )
}
