/* eslint-disable no-debugger */
/* eslint-disable prettier/prettier */
/* eslint-disable react/prop-types */
import React, { useState, useRef } from 'react'
import { useMutation, useQuery } from '@apollo/react-hooks'
import styled from 'styled-components'
import { v4 as uuidv4 } from 'uuid'
import Modal from 'react-modal'
import { Button } from '@pubsweet/ui'
import { th, darken } from '@pubsweet/ui-toolkit'
import moment from 'moment'
import {
  Modal as CreateModal,
  ModalBody,
  ModalFooter,
  ModalHeader,
} from '../../../components'
import { FormBookSettings } from '../Form'

import query from '../graphql'

Modal.setAppElement('#root')
Modal.defaultStyles.overlay.backgroundColor = 'rgba(0,0,0,0.8)'
const BookTitle = styled.span`
  color: ${darken('colorPrimary', 0.5)};
  font-family: ${th('fontInterface')};
`
const Root = styled.div`
  font-family: ${th('fontInterface')};
`
const NewButton = styled(Button)`
  color: ${th('colorPrimary')};
  border: ${th('borderWidth')} ${th('borderStyle')} ${th('colorPrimary')};
  border-radius: ${th('borderRadius')};

  background: white;
  margin: 0;
  padding-top: 0;
  padding-bottom: 0;
  height: 35px;

  &:hover {
    background: transparent;
  }
  &:focus {
    background: transparent;
  }
`

const StyledModal = styled(Modal)`
  > div {
    width: 100%;
  }

  position: fixed;
  top: 50%;
  left: 50%;
  -webkit-transform: translate(-50%, -50%);
  transform: translate(-50%, -50%);
  max-height: 90%;
  width: 90%;
  overflow: auto;
`

export default ({ refetchData, book }) => {
  const [modalIsOpen, setIsOpen] = useState(false)
  const modalRef = useRef(null)
  const [updateBookMetadata] = useMutation(query.UPDATE_BOOK, {
    onCompleted: () => {
      refetchData(uuidv4())
    },
  })

  const { data } = useQuery(query.GET_BOOK, {
    notifyOnNetworkStatusChange: true,
    variables: { id: book },
  })
  return (
    <Root>
      <NewButton
        dataTestId="book-metadata"
        onClick={e => {
          setIsOpen(true)
        }}
        primary
        size="small"
      >
        Settings
      </NewButton>
      <StyledModal isOpen={modalIsOpen}>
        <CreateModal width="90%">
          <ModalHeader hideModal={() => setIsOpen(false)}>
            Settings:{' '}
            <BookTitle>{data && data.getBook && data.getBook.title}</BookTitle>
          </ModalHeader>
          <ModalBody>
            <FormBookSettings
              formikFormRef={modalRef}
              values={data && data.getBook}
            />
          </ModalBody>
          <ModalFooter>
            <Button
              data-test-id="save-book-metadata"
              onClick={async () => {
                const formData = await modalRef.current.triggerSave()
                if (formData) {
                  formData.metadata.pub_date = moment()
                  updateBookMetadata({
                    variables: { id: book, input: formData },
                  })
                  setIsOpen(false)
                }
              }}
              primary
            >
              Save
            </Button>

            <Button
              data-test-id="cancel-book-metadata"
              onClick={() => setIsOpen(false)}
            >
              Cancel
            </Button>
          </ModalFooter>
        </CreateModal>
      </StyledModal>
    </Root>
  )
}
