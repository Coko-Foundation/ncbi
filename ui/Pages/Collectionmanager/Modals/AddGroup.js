/* eslint-disable no-unused-vars */
/* eslint-disable react/no-danger */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable camelcase */
/* eslint-disable react/prop-types */

import React, { useState, useRef } from 'react'
import { useMutation } from '@apollo/client'
import styled from 'styled-components'
import { th, darken } from '@pubsweet/ui-toolkit'
import {
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
  Button,
  Notification,
  FixedLoader,
} from '../../../components'
import { AddGroupForm } from '../index'
import query from '../graphql'

const BookTitle = styled.span`
  color: ${darken('colorPrimary', 0.1)};
  font-family: ${th('fontInterface')};
`

const Root = styled.div`
  font-family: ${th('fontInterface')};
`

export default ({ collection, group: values = {} }) => {
  const [modalIsOpen, setIsOpen] = useState(false)
  const modalRef = useRef(null)

  const [createCustomGroup, { loading }] = useMutation(
    query.CREATE_CUSTOM_GROUP,
  )

  const [updateCustomGroup, { loading: loadingEdit }] = useMutation(
    query.UPDATE_CUSTOM_GROUP,
  )

  return (
    <>
      {values.title ? (
        // eslint-disable-next-line jsx-a11y/click-events-have-key-events
        <span
          dangerouslySetInnerHTML={{ __html: values.title || '' }}
          data-test-id="AddCollectionGroup"
          data-test-modify={values.title}
          onClick={() => {
            setIsOpen(true)
          }}
        />
      ) : (
        <Button
          data-test-id="AddCollectionGroup"
          icon="plus"
          onClick={e => {
            setIsOpen(true)
          }}
          outlined
          size="small"
          status="primary"
        >
          Add Group
        </Button>
      )}
      <Root>
        <Modal isOpen={modalIsOpen}>
          <ModalHeader hideModal={() => setIsOpen(false)}>
            {values.title ? (
              'Modify Group'
            ) : (
              <>
                Add new Group
                <BookTitle> {collection.title}</BookTitle>
              </>
            )}
          </ModalHeader>
          <ModalBody>
            <AddGroupForm formikFormRef={modalRef} values={{}} />
          </ModalBody>
          <ModalFooter>
            <Button
              data-test-id="save-book-metadata"
              onClick={async () => {
                const formData = await modalRef.current.triggerSave()

                if (formData) {
                  // console.log(addGroup)

                  if (values.id) {
                    const input = {
                      id: values.id,
                      title: formData.name,
                      organisationId: collection.organisationId,
                    }

                    await updateCustomGroup({
                      variables: {
                        id: values.id,
                        input,
                      },
                    })
                      .then(() => {
                        setIsOpen(false)

                        Notification({
                          type: 'success',
                          message: 'Custom group was updated',
                        })
                      })
                      .catch(res => {
                        Notification({
                          type: 'danger',
                          message: `Custom group  could not be saved${res.message}`,
                        })

                        console.error(res)
                      })
                  } else {
                    createCustomGroup({
                      variables: {
                        id: collection.id,
                        input: {
                          ...formData,
                          organisationId: collection.organisation.id,
                        },
                      },
                    })
                      .then(() => {
                        setIsOpen(false)

                        Notification({
                          type: 'success',
                          message: 'Custom group was created',
                        })
                      })
                      .catch(res => {
                        Notification({
                          type: 'danger',
                          message: `Custom group  could not be created${res.message}`,
                        })

                        console.error(res)
                      })
                  }

                  setIsOpen(false)
                  Object.assign(collection.settings, formData.settings)
                }
              }}
              status="primary"
            >
              Save
            </Button>
            <Button
              data-test-id="cancel-book-metadata"
              onClick={() => setIsOpen(false)}
              outlined
              status="primary"
            >
              Cancel
            </Button>
          </ModalFooter>
        </Modal>
        {loadingEdit ||
          (loading && <FixedLoader title="Saving custom group..." />)}
      </Root>
    </>
  )
}
