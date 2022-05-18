/* eslint-disable react/no-danger */

import React, { useEffect, useState } from 'react'
import PropTypes from 'prop-types'
import styled from 'styled-components'
import { xor } from 'lodash'
import { Radio } from '@pubsweet/ui'
import { grid, th } from '@pubsweet/ui-toolkit'
import DisplayInlineEditor from './wax/DisplayInlneEditor'

import { Modal, ModalBody, ModalFooter, ModalHeader } from './Modal'
import Button from './common/Button'
import FixedLoader from './common/FixedLoader'
import Checkbox from './common/Checkbox'

import Icon from './common/Icon'
import {
  MoveComponents as MoveIcon,
  RepeatComponents as RepeatIcon,
} from './common/SvgIcon'
import { getSelectedParts } from '../common/utils'

const Root = styled.div`
  font-family: ${th('fontInterface')};
`

const Item = styled.div`
  box-sizing: border-box;
  display: flex;
  width: 100%;
`

const CIcon = styled(Icon)`
  cursor: pointer;
`

const BookComponents = styled.div`
  align-items: center;
  display: flex;
  font-family: ${th('fontInterface')};
`

const ItemNested = styled(Item)`
  padding-left: 60px;
`

const Label = styled.span`
  align-items: center;
  display: flex;
  justify-content: center;
  margin-right: ${grid(1)};
  text-transform: capitalize;
`

const Space = styled.div`
  min-width: 32px;
`

// const delay = 1000

const MoveComponents = ({
  repeatChapters,
  bodyId,
  selectedBookComponents, // in repeat case has only one element
  listOfParts: partsList, // tree list of parts inside body
  idDisabled,
  isLoading,
  updatePlacement,
}) => {
  const [modalIsOpen, setIsOpen] = useState(false)

  const [collapsed, setCollapsed] = useState([])

  const [selectedOptions, setSelectedOptions] = useState([])

  const handleCollapsePart = partId => {
    const newVal = xor(collapsed, [partId])
    setCollapsed(newVal)
  }

  useEffect(() => {
    selectedBookComponents.length === 1
      ? setSelectedOptions(
          getSelectedParts({
            bookComponentId: selectedBookComponents[0].id,
            parts: partsList,
            bodyId,
          }),
        )
      : setSelectedOptions([])
  }, [modalIsOpen])

  const handleSelectPart = partId => {
    if (!repeatChapters) {
      setSelectedOptions([partId])
    } else {
      const newVal = xor(selectedOptions, [partId])
      setSelectedOptions(newVal)
    }
  }

  const closeModal = () => {
    setSelectedOptions([])
    setIsOpen(false)
  }

  return (
    <>
      <Button
        data-test-id={
          repeatChapters ? 'repeat-chapters-to' : 'move-chapters-to'
        }
        disabled={idDisabled || isLoading}
        icon={repeatChapters ? <RepeatIcon /> : <MoveIcon />}
        isLoading={isLoading}
        onClick={e => {
          setIsOpen(true)
        }}
        outlined
        status="primary"
      >
        {repeatChapters ? 'Repeat ' : 'Move '}
      </Button>
      <Root>
        <Modal isOpen={modalIsOpen} onClose={() => setIsOpen(false)}>
          <ModalHeader hideModal={closeModal}>
            {repeatChapters ? (
              <>
                Repeat{' '}
                <span
                  dangerouslySetInnerHTML={{
                    __html:
                      selectedBookComponents.length > 0
                        ? selectedBookComponents[0].title
                        : '',
                  }}
                />
              </>
            ) : (
              'Move chapters'
            )}
          </ModalHeader>
          <ModalBody>
            {/* <Search
              triggerSearch={debounce(v => {
                setSearchValue(v)
              }, delay)}
            /> */}

            {/* show list of selected chapters in case of moving */}
            {!repeatChapters &&
              selectedBookComponents.length &&
              selectedBookComponents.map(item => (
                <BookComponents key={item.title}>
                  <Icon>minus</Icon>
                  <DisplayInlineEditor content={item.title} />
                </BookComponents>
              ))}
            <br />
            {bodyId && (
              <Item>
                <Space />
                <Label onClick={() => handleSelectPart(bodyId)}>
                  <Radio
                    checked={selectedOptions.includes(bodyId)}
                    options={[{ value: bodyId, label: 'Body' }]}
                  />
                  BODY
                </Label>
              </Item>
            )}
            {partsList.map(part => {
              return (
                <>
                  <Item>
                    {part.parts.length > 0 ? (
                      <CIcon
                        color="colorText"
                        onClick={() => handleCollapsePart(part.id)}
                      >
                        {collapsed.includes(part.id)
                          ? 'chevron-right'
                          : 'chevron-down'}
                      </CIcon>
                    ) : (
                      <Space />
                    )}
                    {repeatChapters ? (
                      <Checkbox
                        checked={selectedOptions.includes(part.id)}
                        label={
                          <span
                            dangerouslySetInnerHTML={{ __html: part.title }}
                          />
                        }
                        name={part.id}
                        onClick={() => {
                          handleSelectPart(part.id)
                        }}
                      />
                    ) : (
                      <Label onClick={() => handleSelectPart(part.id)}>
                        <Radio
                          checked={selectedOptions.includes(part.id)}
                          options={[{ value: part.id, label: part.title }]}
                        />

                        <span
                          dangerouslySetInnerHTML={{ __html: part.title }}
                        />
                      </Label>
                    )}
                  </Item>
                  {part.parts.length > 0 &&
                    !collapsed.includes(part.id) &&
                    part.parts.map(partL2 => {
                      return (
                        <ItemNested key={partL2.id}>
                          {repeatChapters ? (
                            <Checkbox
                              checked={selectedOptions.includes(partL2.id)}
                              label={
                                <span
                                  dangerouslySetInnerHTML={{
                                    __html: partL2.title,
                                  }}
                                />
                              }
                              name={partL2.id}
                              onClick={() => {
                                handleSelectPart(partL2.id)
                              }}
                            />
                          ) : (
                            <Label onClick={() => handleSelectPart(partL2.id)}>
                              <Radio
                                checked={selectedOptions.includes(partL2.id)}
                              />

                              <span
                                dangerouslySetInnerHTML={{
                                  __html: partL2.title,
                                }}
                              />
                            </Label>
                          )}
                        </ItemNested>
                      )
                    })}
                </>
              )
            })}
          </ModalBody>
          <ModalFooter>
            <Button
              data-test-id="save-book-metadata"
              disabled={isLoading || selectedOptions.length < 1}
              onClick={async () => {
                await updatePlacement({
                  selectedBookComponents,
                  selectedParts: selectedOptions,
                  repeatChapters,
                })

                closeModal()
              }}
              status="primary"
              title="Select one or more parts to save"
            >
              {isLoading ? 'Saving...' : 'Save'}
            </Button>

            <Button
              data-test-id="cancel-book-metadata"
              onClick={() => {
                closeModal()
              }}
              outlined
              status="primary"
            >
              {isLoading ? 'Close' : 'Cancel'}
            </Button>
          </ModalFooter>
        </Modal>
        {isLoading && <FixedLoader title="Updating places..." />}
      </Root>
    </>
  )
}

MoveComponents.propTypes = {
  /** Boolean value defining if the form will be used for repeating chapters */
  repeatChapters: PropTypes.bool,
  /** Array of Objects defining selected components,in repeat case has only one item */
  selectedBookComponents: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string,
      title: PropTypes.string,
      parentid: PropTypes.string,
    }),
  ), // tree list of parts inside body
  listOfParts: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string,
      title: PropTypes.string,
      parts: PropTypes.arrayOf(
        PropTypes.shape({
          id: PropTypes.string,
          title: PropTypes.string,
        }),
      ),
    }),
  ),

  /** Boolean value defining if the save button will be disabled */
  idDisabled: PropTypes.bool,
  /** Boolean value defining if the form is saving or loading  */
  isLoading: PropTypes.bool,
  updatePlacement: PropTypes.func.isRequired,
  bodyId: PropTypes.string,
}

MoveComponents.defaultProps = {
  selectedBookComponents: [],
  listOfParts: [],
  repeatChapters: false,
  idDisabled: false,
  isLoading: false,
  bodyId: null,
}

export default MoveComponents
