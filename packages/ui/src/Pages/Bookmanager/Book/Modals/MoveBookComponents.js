/* eslint-disable camelcase */
/* eslint-disable no-debugger */
/* eslint-disable prettier/prettier */
/* eslint-disable react/prop-types */
import React, { useState, useRef } from 'react'
import { useMutation } from '@apollo/react-hooks'
import styled from 'styled-components'
import Modal from 'react-modal'
import { Button } from '@pubsweet/ui'
import { th } from '@pubsweet/ui-toolkit'
import {
  Modal as CreateModal,
  ModalBody,
  ModalFooter,
  ModalHeader,
  IconButton,
} from '../../../../components'
// import { FormBookPart } from '../Form'

import query from '../../graphql'

Modal.setAppElement('#root')
Modal.defaultStyles.overlay.backgroundColor = 'rgba(0,0,0,0.8)'

const Root = styled.div`
  font-family: ${th('fontInterface')};
`

const StyledModal = styled(Modal)`
  @media (max-width: '1024px') {
    width: 75%;
  }
  width: 95%;
  > div {
    width: 100%;
  }
  position: fixed;
  top: 50%;
  left: 50%;
  -webkit-transform: translate(-50%, -50%);
  transform: translate(-50%, -50%);
`

export default ({ book }) => {
  const [modalIsOpen, setIsOpen] = useState(false)
  const modalRef = useRef(null)
  const [addPart] = useMutation(query.NEW_PART, {})
  return (
    <>
      <IconButton
        color={th('colorPrimary')}
        data-test-id="move-chapters-to"
        icon="corner-left-up"
        onClick={e => {
          setIsOpen(true)
        }}
        outline
        size="small"
      >
        Move
      </IconButton>
      <Root>
        <StyledModal isOpen={modalIsOpen}>
          <CreateModal width="90%">
            <ModalHeader hideModal={() => setIsOpen(false)}>
              Move chapters to
            </ModalHeader>
            <ModalBody>
              {/* <FormBookPart formikFormRef={modalRef} values={book} /> */}
            </ModalBody>
            <ModalFooter>
              <Button
                data-test-id="save-book-metadata"
                onClick={async () => {
                  const formData = await modalRef.current.triggerSave()
                  // formData.metadata.editor = formData.metadata.editor.map(
                  //   item => omit(item, ['__typename', 'id']),
                  // )
                  if (formData) {
                    addPart({
                      // update: (store, { data: { updateBook } }) => {},
                      variables: { id: book.id, input: formData },
                    })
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
              >
                Cancel
              </Button>
            </ModalFooter>
          </CreateModal>
        </StyledModal>
      </Root>
    </>
  )
}
