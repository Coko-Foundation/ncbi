/* eslint-disable no-debugger */
/* eslint-disable no-param-reassign */
/* eslint-disable react/prop-types */
/* eslint-disable camelcase */
/* stylelint-disable declaration-no-important */

import React, { useState, useEffect } from 'react'
import { useMutation } from '@apollo/client'
import { getOperationName } from '@apollo/client/utilities'
import { Button, SelectDropdown, IconButton } from '@pubsweet/ui'
import styled from 'styled-components'
// import { th } from '@pubsweet/ui-toolkit'
import { Modal, ModalFooter } from '../../../../components'
import query from '../../graphql'

const ModalBody = styled.div`
  align-items: center;
  display: flex;
  justify-content: center;
  min-height: 150px !important;
  padding: 10px;
`

const DeleteButton = styled(IconButton)`
  justify-content: center;
  min-width: 50px;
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
      <Modal isOpen={modalIsOpen}>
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
              await deleteSupplementaryFile({
                refetchQueries: [
                  getOperationName(query.GET_BOOK_USERS),
                  getOperationName(query.GET_BOOK_COMPONENT),
                ],
                variables: {
                  parentId: fileDetails.parentId,
                  versionName:
                    selectOptions.find(sel => sel.selected).value || undefined,
                },
              })

              if (
                selectOptions.find(x => x.selected).label === 'All Versions'
              ) {
                const files = supp_files.files.filter(
                  item => item.parentId !== fileDetails.parentId,
                )

                const { more } = supp_files
                setSupplementaryFiles({ files, more })
              } else {
                const files = supp_files.files.filter(
                  item => item.id !== fileDetails.id,
                )

                const { more } = supp_files
                setSupplementaryFiles({ files, more })
              }

              setIsOpen(false)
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
      </Modal>
    </>
  )
}

export default ConfirmDeleteSupplementaryFile
