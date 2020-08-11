/* eslint-disable no-param-reassign */
/* eslint-disable react/prop-types */
import React, { useState, useEffect } from 'react'
import { Button, SelectDropdown, IconButton } from '@pubsweet/ui'
import Modal from 'react-modal'
import styled from 'styled-components'
// import { th } from '@pubsweet/ui-toolkit'
import { Modal as CreateModal, ModalFooter } from '../../../../components'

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

const ConfirmDeleteSupplementaryFile = ({ versionName, fileDetails }) => {
  const [modalIsOpen, setIsOpen] = useState(false)
  const options = [
    {
      label: `Current Version (V${versionName})`,
      selected: true,
      value: versionName,
    },
    { label: 'All Versions', selected: false, value: 'all' },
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
        icon="trash-2"
        onClick={e => {
          setIsOpen(true)
        }}
        size={3}
      />
      <StyledModal isOpen={modalIsOpen}>
        <CreateModal>
          <ModalBody>
            <span> Which file version do you want to delete: </span>
            <SelectDropdown
              onChange={item => {
                const items = selectOptions.map(el => {
                  el.value === item.value
                    ? (el.selected = true)
                    : (el.selected = false)
                  return el
                })
                setSelectedOptions([...items])
              }}
              options={selectOptions}
              value={selectOptions.find(item => item.selected)}
            />
          </ModalBody>
          <ModalFooter>
            <Button
              data-test-id="confirm"
              onClick={async () => {
                setIsOpen(false)
                // todo logic of delete backend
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
