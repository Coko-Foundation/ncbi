/* eslint-disable react/no-danger */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable camelcase */
/* eslint-disable no-debugger */
/* eslint-disable prettier/prettier */
/* eslint-disable react/prop-types */
/* stylelint-disable property-no-vendor-prefix */
import React, { useState, useRef } from 'react'
// import { useMutation } from '@apollo/client'
import styled from 'styled-components'
import { Button, Action as ActionButton } from '@pubsweet/ui'
import { th } from '@pubsweet/ui-toolkit'
import { Modal, ModalBody, ModalFooter, ModalHeader } from '../../../components'
import { CollectionSettingsForm } from '../index'
// import query from '../../graphql'

const Root = styled.div`
  font-family: ${th('fontInterface')};
`

export default ({ values = {} }) => {
  const [modalIsOpen, setIsOpen] = useState(false)
  const modalRef = useRef(null)
  //   const [addPart] = useMutation(query.NEW_PART, {})
  //   const [updateBookComponent] = useMutation(query.UPDATE_BOOK_COMPONENT)

  return (
    <>
      <ActionButton
        color={th('colorWhite')}
        data-test-id="collectionSettings"
        icon="plus"
        onClick={e => {
          setIsOpen(true)
        }}
        outlined
        size="small"
      >
        Collection settings
      </ActionButton>

      <Root>
        <Modal isOpen={modalIsOpen}>
          <ModalHeader hideModal={() => setIsOpen(false)}>
            Collection settings
          </ModalHeader>
          <ModalBody>
            <CollectionSettingsForm formikFormRef={modalRef} values={values} />
          </ModalBody>
          <ModalFooter>
            <Button
              data-test-id="save-book-metadata"
              onClick={async () => {
                const formData = await modalRef.current.triggerSave()

                if (formData) {
                  if (values.id) {
                    // const input = {
                    //   id: values.id,
                    //   title: formData.name,
                    //   abstract: formData.content,
                    //   metadata: {
                    //     author: formData.metadata.editor,
                    //   },
                    // }
                    // await updateBookComponent({
                    //   variables: {
                    //     id: values.id,
                    //     input,
                    //   },
                    // })
                  }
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
