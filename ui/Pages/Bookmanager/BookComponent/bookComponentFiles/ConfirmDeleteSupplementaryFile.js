/* eslint-disable no-debugger */
/* eslint-disable no-param-reassign */
/* eslint-disable react/prop-types */
/* eslint-disable camelcase */

import React, { useState, useEffect } from 'react'
import { getOperationName } from 'apollo-utilities'
import { useMutation } from '@apollo/react-hooks'
import { Button, SelectDropdown, IconButton } from '@pubsweet/ui'
import Modal from 'react-modal'
import styled from 'styled-components'
// import { th } from '@pubsweet/ui-toolkit'
import { Modal as CreateModal, ModalFooter } from '../../../../components'
import query from '../../graphql'

Modal.setAppElement('#root')
Modal.defaultStyles.overlay.backgroundColor = 'rgba(0,0,0,0.8)'

const StyledModal = styled(Modal)`
  > div {
    width: 100%;
  }

  position: fixed;
  top: 50%;
  left: 50%;
  -webkit-transform: translate(-50%, -50%);
  transform: translate(-50%, -50%);
  width: 50%;
`
const ModalBody = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 10px;
  min-height: 150px !important;
`
const DeleteButton = styled(IconButton)`
  min-width: 50px;
  justify-content: center;
`

const ConfirmDeleteSupplementaryFile = ({
  versionName,
  fileDetails,
  hasMultipleVersions,
  setSupplementaryFiles,
  supp_files,
  disabled,
}) => {
  const [modalIsOpen, setIsOpen] = useState(false)

  const [deleteSupplementaryFile] = useMutation(query.DELETE_SUPPLEMENTARY_FILE)
  const options = [
    {
      label: `Current Version (V${versionName})`,
      selected: true,
      value: versionName,
    },
    { label: 'All Versions', selected: false, value: null },
  ]
  const [selectOptions, setSelectedOptions] = useState(options)
  useEffect(() => {
    const items = selectOptions.map((el, index) => {
      el.selected = index === 0
      return el
    })
    setSelectedOptions([...items])
  }, [modalIsOpen])

  return (
    <>
      <DeleteButton
        color="red"
        dataTestId="book-comp-delete"
        disabled={disabled}
        icon="trash-2"
        onClick={e => {
          setIsOpen(true)
        }}
        size={3}
      />
      <StyledModal isOpen={modalIsOpen}>
        <CreateModal>
          <ModalBody>
            {hasMultipleVersions ? (
              <>
                <span> Which file version do you want to delete: </span>
                <SelectDropdown
                  onChange={item => {
                    const items = selectOptions.map(el => {
                      el.selected = el.value === item.value

                      return el
                    })
                    setSelectedOptions([...items])
                  }}
                  options={selectOptions}
                  value={selectOptions.find(item => item.selected)}
                />
              </>
            ) : (
              <span>
                Are you sure you want to delete this file? This action cannot be
                undone.
              </span>
            )}
          </ModalBody>
          <ModalFooter>
            <Button
              data-test-id="confirm"
              onClick={async () => {
                setIsOpen(false)
                await deleteSupplementaryFile({
                  refetchQueries: [
                    getOperationName(query.GET_BOOK_USERS),
                    getOperationName(query.GET_BOOK_COMPONENT),
                  ],
                  variables: {
                    parentId: fileDetails.parentId,
                    versionName:
                      selectOptions.find(sel => sel.selected).value ||
                      undefined,
                  },
                })
                const files = supp_files.files.filter(
                  item => item.id !== fileDetails.id,
                )
                const { more } = supp_files
                setSupplementaryFiles({ files, more })
              }}
              primary
              size="small"
            >
              Delete
            </Button>

            <Button
              data-test-id="cancel"
              onClick={() => setIsOpen(false)}
              primary
            >
              cancel
            </Button>
          </ModalFooter>
        </CreateModal>
      </StyledModal>
    </>
  )
}

export default ConfirmDeleteSupplementaryFile
