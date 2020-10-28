/* eslint-disable array-callback-return */
/* eslint-disable sort-keys */
/* eslint-disable camelcase */
/* eslint-disable no-debugger */
/* eslint-disable prettier/prettier */
/* eslint-disable react/prop-types */
import React, { useState } from 'react'
import { useMutation } from '@apollo/react-hooks'
import { getOperationName } from 'apollo-utilities'
import styled from 'styled-components'
import _ from 'lodash'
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

import query from '../../graphql'

Modal.setAppElement('#root')
Modal.defaultStyles.overlay.backgroundColor = 'rgba(0,0,0,0.8)'

const Root = styled.div`
  font-family: ${th('fontInterface')};
`
const BookComponents = styled.div`
  font-family: ${th('fontInterface')};
  display: block;
  margin-left: 30px;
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

export default ({
  book,
  treeList,
  bookComponents,
  setSelectedRows,
  setSelectAll,
}) => {
  const [modalIsOpen, setIsOpen] = useState(false)
  const [selectedOption, setSelectedOption] = useState()
  const [type, setType] = useState()
  const [updateBookComponentOrder] = useMutation(
    query.UPDATE_BOOK_COMPONENT_ORDER,
  )

  const customStyles = {
    option: (provided, state) => ({
      ...provided,
      color: state.data.type === 'section' ? '#0071BC' : '#212121',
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
      label: section.label.replace(/([a-z0-9])([A-Z])/g, '$1 $2').toUpperCase(),
      value: section.id,
      type: 'section',
      level: 0,
    })

    treeList &&
      treeList
        .filter(
          x =>
            x.divisionId === section.id &&
            x.componentType === 'part' &&
            !x.parentid,
        )
        .map(item => {
          optionsList.push({
            label: item.title,
            value: item.id,
            type: item.componentType,
            level: getLevel(item),
          })

          item.children &&
            item.children
              .filter(x => x.componentType === 'part')
              .map(itm =>
                optionsList.push({
                  label: itm.title,
                  value: itm.id,
                  type: itm.componentType,
                  level: getLevel(itm),
                }),
              )
        })

    return section
  })

  // eslint-disable-next-line no-shadow
  const getPostObject = (type, divisionId, bookComponents) => {
    const postObject = {
      bookId: book.id,
      divisionId: null,
      ids: bookComponents.map(i => i.id),
      index: 0,
      partId: null,
    }
    if (type) {
      if (type === 'section') {
        postObject.divisionId = selectedOption
        postObject.index =
          book.divisions.find(x => x.id === selectedOption).bookComponents
            .length || 0
        postObject.partId = null
        // postObject.id = item.id
        return postObject
      }
      if (type === 'part') {
        postObject.partId = selectedOption
        postObject.divisionId = divisionId
        // postObject.id = item.id
        postObject.index =
          book.parts.find(x => x.id === selectedOption).bookComponents.length ||
          0
      }
    }

    return postObject
  }

  return (
    <>
      <IconButton
        color={th('colorPrimary')}
        data-test-id="move-chapters-to"
        disabled={bookComponents.length <= 0}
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
                          .map(item => (
                            <BookComponents>
                              {(item.title || '').replace(/<[^>]+>/g, '')}
                            </BookComponents>
                          ))}
                      </>
                    ) : null}
                  </Accordion>
                ) : null,
              ])}
              <br />
              <div>Search or select section or part</div>
              <Select
                menuPortalTarget={document.body}
                onChange={selected => {
                  if (selected) {
                    setType(selected.type)
                    setSelectedOption(selected.value)
                  } else {
                    setSelectedOption(null)
                  }
                }}
                options={optionsList}
                styles={customStyles}
                // selectedOption
              />
            </ModalBody>
            <ModalFooter>
              <Button
                data-test-id="save-book-metadata"
                disabled={!selectedOption}
                isClearable
                onClick={async () => {
                  if (bookComponents.length) {
                    const grouped = _.mapValues(
                      _.groupBy(bookComponents, 'divisionId'),
                    )
                    _.forEach(grouped, (itm, key) => {
                      const postObject = getPostObject(type, key, itm)
                      updateBookComponentOrder({
                        refetchQueries: [
                          getOperationName(query.GET_BOOK_USERS),
                        ],
                        variables: postObject,
                      })
                    })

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
          </CreateModal>
        </StyledModal>
      </Root>
    </>
  )
}
