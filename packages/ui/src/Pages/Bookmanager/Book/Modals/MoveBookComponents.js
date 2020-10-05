/* eslint-disable sort-keys */
/* eslint-disable camelcase */
/* eslint-disable no-debugger */
/* eslint-disable prettier/prettier */
/* eslint-disable react/prop-types */
import React, { useState, useRef } from 'react'
import { useMutation } from '@apollo/react-hooks'
import styled from 'styled-components'
import Modal from 'react-modal'
import { Button, Accordion } from '@pubsweet/ui'
import { th } from '@pubsweet/ui-toolkit'
import Select from 'react-select'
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
    min-height: 800px;
    width: 100%;
  }
  position: fixed;
  top: 50%;
  left: 50%;
  -webkit-transform: translate(-50%, -50%);
  transform: translate(-50%, -50%);
`

export default ({ book, treeList, bookComponents }) => {
  const [modalIsOpen, setIsOpen] = useState(false)
  const modalRef = useRef(null)
  const [addPart] = useMutation(query.NEW_PART, {})
  const customStyles = {
    option: (provided, state) => ({
      ...provided,
      color: state.data.type === 'section' ? 'blue' : 'black',
      fontWeight: state.data.type === 'part' ? '700' : '500',
      paddingLeft: `${(state.data.level + 1) * 10}px`,
    }),

    singleValue: (provided, state) => {
      const opacity = state.isDisabled ? 0.5 : 1
      const transition = 'opacity 300ms'

      return { ...provided, opacity, transition }
    },
  }

  const getLevel = item => {
    let level = 1
    if (item.parentid) {
      level = 2
    }
    const l2PArentid =
      item.parentid && treeList.find(x => x.id === item.parentid)
    if (l2PArentid && l2PArentid.parentid) {
      level = 3
    }
    return level
  }

  const optionsList = []
  book.divisions.map(section => {
    optionsList.push({
      label: section.label,
      value: section.id,
      type: 'section',
      level: 0,
    })

    treeList &&
      treeList
        .filter(x => x.divisionId === section.id)
        .map(item =>
          optionsList.push({
            label: item.title,
            value: item.id,
            type: item.componentType,
            level: getLevel(item),
          }),
        )

    return section
  })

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
              {book.divisions.map(section => [
                bookComponents.filter(x => x.divisionId === section.id)
                  .length ? (
                  <Accordion
                    label={section.label.replace(/([a-z0-9])([A-Z])/g, '$1 $2')}
                    startExpanded
                  >
                    {bookComponents.filter(x => x.divisionId === section.id)
                      .length ? (
                      <>
                        {bookComponents
                          .filter(x => x.divisionId === section.id)
                          .map(item =>
                            (item.title || '').replace(/<[^>]+>/g, ''),
                          )}
                      </>
                    ) : null}
                  </Accordion>
                ) : null,
              ])}
              <br />
              <div>Search or select section or part</div>
              <Select
                menuPortalTarget={document.body}
                options={optionsList}
                styles={customStyles}
              />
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
