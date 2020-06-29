/* eslint-disable no-debugger */
/* eslint-disable prettier/prettier */
/* eslint-disable react/prop-types */
import React, { useState, useRef, useContext } from 'react'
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
} from '../../../components'
import query from '../graphql'
import ConstantsContext from '../../../../../client/app/constantsContext'

Modal.setAppElement('#root')
Modal.defaultStyles.overlay.backgroundColor = 'rgba(0,0,0,0.8)'

const Root = styled.div`
  font-family: ${th('fontInterface')};
`
const NewButton = styled(Button)`
  background: grey;
  &:hover {
    background: grey;
  }
  &:focus {
    background: grey;
  }
`

const OutlinedButton = styled(Button)`
  color: ${th('colorPrimary')};
  border: ${th('borderWidth')} ${th('borderStyle')} ${th('colorPrimary')};
  border-radius: ${th('borderRadius')};

  background: transparent;
  margin: 0 10px;

  &:hover {
    background: transparent;
  }
  &:focus {
    background: transparent;
  }
`
const Part = styled.span`
  font-family: ${th('fontInterface')};
  margin-right: 20px;
  margin-left: 20px;
`
const Body = styled.div`
  font-family: ${th('fontInterface')};
  margin: 20px;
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
  width: 90%;
`

export default ({ book, bookComponent, ...props }) => {
  const [modalIsOpen, setIsOpen] = useState(false)
  const modalRef = useRef(null)
  const [publishBookComponent] = useMutation(query.BOOK_COMPONENT_PUBLISH)
  const { s } = useContext(ConstantsContext)

  return (
    <Root>
      <NewButton
        dataTestId="book-comp-publish"
        onClick={e => {
          setIsOpen(true)
        }}
        primary
        size="small"
        {...props}
      >
        Publish
      </NewButton>
      <StyledModal isOpen={modalIsOpen}>
        <CreateModal width="90%">
          <ModalHeader hideModal={() => setIsOpen(false)}>
            <Part>
              <strong> {s('pages.publish')}</strong>
            </Part>
            <Part> {s('pages.version')} 1 </Part>
            <Part> {s('pages.status')}: Ready to publish </Part>
          </ModalHeader>
          <ModalBody>
            <Body>
              {s('confirm.publishBook')} <strong>{bookComponent.title}</strong>
            </Body>
          </ModalBody>
          <ModalFooter>
            <Button
              data-test-id="save-book-comp-publish"
              onClick={async () => {
                // const formData = await modalRef.current.triggerSave()
                // if (formData) {
                publishBookComponent({
                  variables: {
                    bookComponent: [
                      { id: bookComponent.id, type: 'newPublishedVersion' },
                    ],
                  },
                })
                setIsOpen(false)
                // }
              }}
              primary
            >
              {s('pages.publish')}
            </Button>

            <OutlinedButton
              data-test-id="cancel-book-comp-publish"
              onClick={() => setIsOpen(false)}
              primary
            >
              {s('form.cancel')}
            </OutlinedButton>
          </ModalFooter>
        </CreateModal>
      </StyledModal>
    </Root>
  )
}
