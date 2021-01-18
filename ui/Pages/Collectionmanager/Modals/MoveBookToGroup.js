/* eslint-disable no-unused-vars */
/* eslint-disable array-callback-return */
/* eslint-disable camelcase */
/* eslint-disable react/prop-types */
/* stylelint-disable property-no-vendor-prefix */
import React, { useState } from 'react'
import { useMutation } from '@apollo/client'
import { getOperationName } from '@apollo/client/utilities'
import styled from 'styled-components'
import { Button } from '@pubsweet/ui'
import { th } from '@pubsweet/ui-toolkit'
import Select from 'react-select'
import {
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
  IconButton,
} from '../../../components'

// import query from '../../graphql'

const Root = styled.div`
  font-family: ${th('fontInterface')};
`
const BookComponents = styled.div`
  display: block;
  font-family: ${th('fontInterface')};
  margin-left: 30px;
`

export default ({ books, setSelectedRows, setSelectAll, groups }) => {
  const [modalIsOpen, setIsOpen] = useState(false)
  const [selectedOption, setSelectedOption] = useState()

  //   const [updateBookComponentOrder] = useMutation(
  //     query.UPDATE_BOOK_COMPONENT_ORDER,
  //   )

  const optionsList = groups.map(item => ({
    label: item.title,
    value: item.id,
  }))

  return (
    <>
      <IconButton
        color={th('colorPrimary')}
        data-test-id="move-chapters-to"
        // disabled={books.length <= 0}
        icon="corner-left-up"
        onClick={e => {
          setIsOpen(true)
        }}
        outlined
        size="small"
      >
        Move
      </IconButton>
      <Root>
        <Modal isOpen={modalIsOpen}>
          <ModalHeader hideModal={() => setIsOpen(false)}>
            Move chapters to
          </ModalHeader>
          <ModalBody>
            {books.map(item => (
              <BookComponents key={item.title}>
                {(item.title || '').replace(/<[^>]+>/g, '')}
              </BookComponents>
            ))}

            <br />
            <div>Search or select group</div>
            <Select
              menuPortalTarget={document.body}
              onChange={selected => {
                if (selected) {
                  setSelectedOption(selected.value)
                } else {
                  setSelectedOption(null)
                }
              }}
              options={optionsList}
              // selectedOption
            />
          </ModalBody>
          <ModalFooter>
            <Button
              data-test-id="save-book-metadata"
              disabled={!selectedOption}
              isClearable
              onClick={async () => {
                if (books.length) {
                  // updateBookComponentOrder({
                  // refetchQueries: [getOperationName(query.GET_BOOK_USERS)],
                  // variables: postObject,
                  // })
                  setSelectedRows([])
                  setSelectAll(false)
                  setIsOpen(false)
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
