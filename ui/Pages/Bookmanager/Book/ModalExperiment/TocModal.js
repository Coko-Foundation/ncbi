/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable camelcase */
/* eslint-disable react/prop-types */

import React, { useRef } from 'react'
import styled from 'styled-components'
// import { getOperationName } from '@apollo/client/utilities'
import { th, darken } from '@pubsweet/ui-toolkit'
import DivisionWrapper from './DivisionWrapper'
import {
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
  Button,
  Line,
} from '../../../../components'

const BookTitle = styled.span`
  color: ${darken('colorPrimary', 0.1)};
  font-family: ${th('fontInterface')};
`

export default ({ book, modalIsOpen, setIsOpen, ...rest }) => {
  const modalRef = useRef(null)

  return (
    <Modal isOpen={modalIsOpen}>
      <ModalHeader hideModal={() => setIsOpen(false)}>
        <>
          Toc Builder
          <BookTitle> {book.title}</BookTitle>
        </>
      </ModalHeader>
      <ModalBody>
        {book.divisions.map((section, sectionIndex) => [
          <DivisionWrapper
            {...rest}
            book={book}
            key={section.id}
            section={section}
          />,
          sectionIndex !== 2 ? <Line key="line" /> : '',
        ])}
      </ModalBody>
      <ModalFooter>
        <Button
          data-test-id="save-book-metadata"
          disabled={false}
          onClick={async () => {
            await modalRef.current.handleSubmit()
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
  )
}
