/* eslint-disable react/no-danger */

import React, { useEffect, useState } from 'react'
import PropTypes from 'prop-types'
import styled from 'styled-components'
import { xor } from 'lodash'
import { grid, th } from '@pubsweet/ui-toolkit'
import DisplayInlineEditor from './wax/DisplayInlneEditor'

import { Modal, ModalBody, ModalFooter, ModalHeader } from './Modal'
import {
  Button,
  ButtonGroup,
  FixedLoader,
  Search as UISearch,
  Spinner,
} from './common'

import {
  MoveComponents as MoveIcon,
  RepeatComponents as RepeatIcon,
} from './common/SvgIcon'
import { getSelectedParts } from '../common/utils'

const Root = styled.div`
  font-family: ${th('fontInterface')};
`

const Item = styled.div`
  background-color: ${({ selected }) =>
    selected ? th('colorTextPlaceholder') : th('colorBackground')};
  box-sizing: border-box;
  cursor: pointer;
  display: flex;
  padding: ${grid(0.5)} ${grid(1)};
  width: 100%;
`

const BookComponents = styled.div`
  align-items: center;
  display: flex;
  font-family: ${th('fontInterface')};
`

const Label = styled.span`
  align-items: center;
  display: flex;
  justify-content: center;
  margin-right: ${grid(1)};
  text-transform: ${({ searchLabel }) => (searchLabel ? 'none' : 'capitalize')};
`

const SearchWrapper = styled.div`
  align-items: center;
  display: flex;
  gap: ${grid(0.5)};
  width: 100%;
`

const Search = styled(UISearch)`
  flex-grow: 1;
`

const ResultsWrapper = styled.div``

const MoveComponents = ({
  repeatChapters,
  bodyId,
  selectedBookComponents, // in repeat case has only one element
  listOfParts: partsList, // tree list of parts inside body
  loadingParts,
  idDisabled,
  isLoading,
  updatePlacement,
  onMoveInsidePart,
  onMoveAbove,
  onMoveBelow,
  onSearch,
}) => {
  const [modalIsOpen, setIsOpen] = useState(false)

  const [selectedOptions, setSelectedOptions] = useState([])
  const [searchTerm, setSearchTerm] = useState('')
  const [showSearchResults, setShowSearchResults] = useState(false)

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
  }, [partsList])

  const handleSelectPart = partId => {
    if (!repeatChapters) {
      setSelectedOptions([partId])
    } else {
      const newVal = xor(selectedOptions, [partId])
      setSelectedOptions(newVal)
    }
  }

  const handleSearch = () => {
    onSearch({ searchTerm, repeatChapters })
    setShowSearchResults(true)
  }

  const handleClear = () => {
    setSearchTerm('')
    setShowSearchResults(false)
  }

  const handleCloseModal = () => {
    setSelectedOptions([])
    setIsOpen(false)
    setShowSearchResults(false)
    setSearchTerm('')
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
        <Modal isOpen={modalIsOpen} onClose={handleCloseModal}>
          <ModalHeader hideModal={handleCloseModal}>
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
              'Move'
            )}
          </ModalHeader>
          <ModalBody height="60vh">
            {/* show list of selected chapters in case of moving */}
            {!repeatChapters &&
              selectedBookComponents.length &&
              selectedBookComponents.map(item => (
                <BookComponents key={item.title}>
                  {/* <Icon>minus</Icon> */}
                  <DisplayInlineEditor content={item.title} />
                </BookComponents>
              ))}
            <br />
            <Item>
              <Label searchLabel>Search for the position:</Label>
            </Item>
            <Item>
              <SearchWrapper>
                <Search
                  customSearchValue={searchTerm}
                  onCustomSearchChange={e => setSearchTerm(e.target.value)}
                />
                <ButtonGroup>
                  <Button onClick={handleSearch} status="primary">
                    Search
                  </Button>
                  <Button onClick={handleClear} outlined status="primary">
                    Clear
                  </Button>
                </ButtonGroup>
              </SearchWrapper>
            </Item>

            <br />
            <ResultsWrapper>
              {loadingParts && <Spinner label="Searching..." />}
              {/* {!loadingParts && showSearchResults && bodyId && (
                <Item
                  key={bodyId}
                  onClick={() => handleSelectPart(bodyId)}
                  selected={selectedOptions.includes(bodyId)}
                >
                  <Label>BODY</Label>
                </Item>
              )} */}
              {!loadingParts &&
                showSearchResults &&
                partsList &&
                partsList.map(part => {
                  return (
                    <Item
                      key={part.id}
                      onClick={() => handleSelectPart(part.id)}
                      selected={selectedOptions.includes(part.id)}
                    >
                      <Label>
                        <span
                          dangerouslySetInnerHTML={{
                            __html: part.title,
                          }}
                        />
                      </Label>
                    </Item>
                  )
                })}
            </ResultsWrapper>
          </ModalBody>
          <ModalFooter>
            {repeatChapters && (
              <Button
                data-test-id="save-book-metadata"
                disabled={isLoading || selectedOptions.length < 1}
                onClick={async () => {
                  await updatePlacement({
                    selectedBookComponents,
                    selectedParts: selectedOptions,
                    repeatChapters,
                  })

                  handleCloseModal()
                }}
                status="primary"
                title="Select one or more parts to save"
              >
                {isLoading ? 'Saving...' : 'Save'}
              </Button>
            )}

            {!repeatChapters && (
              <>
                <Button
                  data-test-id="move-into-target-metadata"
                  disabled={
                    isLoading ||
                    selectedOptions.length < 1 ||
                    !selectedOptions[0] ||
                    !partsList
                      .filter(p => p.componentType === 'part')
                      .find(pL => pL.id === selectedOptions[0])
                  }
                  onClick={async () => {
                    await onMoveInsidePart({
                      targetId: selectedOptions[0],
                      componentIds: selectedBookComponents.map(bc => bc.id),
                    })

                    handleCloseModal()
                  }}
                  status="primary"
                  title="Select one or more parts to save"
                >
                  {isLoading ? 'Moving...' : 'Move inside'}
                </Button>

                <Button
                  data-test-id="move-below-target-metadata"
                  disabled={
                    isLoading ||
                    selectedOptions.length < 1 ||
                    !selectedOptions[0] ||
                    selectedOptions[0] === bodyId
                  }
                  onClick={async () => {
                    await onMoveBelow({
                      targetId: selectedOptions[0],
                      componentIds: selectedBookComponents.map(bc => bc.id),
                    })

                    handleCloseModal()
                  }}
                  status="primary"
                  title="Select one or more parts to save"
                >
                  {isLoading ? 'Moving...' : 'Move below'}
                </Button>

                <Button
                  data-test-id="move-above-target-metadata"
                  disabled={
                    isLoading ||
                    selectedOptions.length < 1 ||
                    !selectedOptions[0] ||
                    selectedOptions[0] === bodyId
                  }
                  onClick={async () => {
                    await onMoveAbove({
                      targetId: selectedOptions[0],
                      componentIds: selectedBookComponents.map(bc => bc.id),
                    })

                    handleCloseModal()
                  }}
                  status="primary"
                  title="Select one or more parts to save"
                >
                  {isLoading ? 'Moving...' : 'Move above'}
                </Button>
              </>
            )}

            <Button
              data-test-id="cancel-book-metadata"
              onClick={() => {
                handleCloseModal()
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
  onMoveAbove: PropTypes.func.isRequired,
  onMoveBelow: PropTypes.func.isRequired,
  onMoveInsidePart: PropTypes.func.isRequired,
  onSearch: PropTypes.func.isRequired,
  bodyId: PropTypes.string,
  loadingParts: PropTypes.bool,
}

MoveComponents.defaultProps = {
  selectedBookComponents: [],
  listOfParts: [],
  repeatChapters: false,
  idDisabled: false,
  isLoading: false,
  bodyId: null,
  loadingParts: false,
}

export default MoveComponents
