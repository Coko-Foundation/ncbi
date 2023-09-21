/* eslint-disable react/no-danger */

import React, { useEffect, useState } from 'react'
import PropTypes from 'prop-types'
import styled, { css } from 'styled-components'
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
  Tag as UITag,
  Toggle,
  Icon,
  Checkbox,
} from './common'

import {
  MoveComponents as MoveIcon,
  RepeatComponents as RepeatIcon,
} from './common/SvgIcon'
import { getSelectedParts } from '../common/utils'

// #region styled
const BookComponents = styled.div`
  align-items: center;
  display: inline-block;
`

const Item = styled.div`
  box-sizing: border-box;
  cursor: pointer;
  display: flex;
  width: 100%;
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

const ResultsLabel = styled.div`
  border-bottom: 1px solid ${th('colorText')};
  display: flex;
  justify-content: space-between;
  margin-bottom: ${grid(1)};
`

const Result = styled.div`
  border: 1px solid transparent;
  cursor: pointer;
  display: flex;
  gap: ${grid(1)};
  padding: ${grid(1)};
  transition: all 0.1s ease-in;

  &:hover {
    border: 1px solid ${th('colorPrimary')};
  }

  /* stylelint-disable order/properties-alphabetical-order */
  ${({ selected }) =>
    selected &&
    css`
      border: 1px solid ${th('colorPrimary')};
      box-shadow: -4px 0px ${th('colorPrimary')};
    `}
`

const ResultsWrapper = styled.div`
  > div:nth-of-type(odd):not(:first-child) {
    background: ${th('colorBackgroundHue')};
  }
`

const Tag = styled(UITag)`
  background-color: ${th('colorPrimaryLighter')};
  color: ${th('colorPrimary')};
`

/* display: flex;
justify */
const NoResults = styled.div`
  padding: ${grid(2)} 0;
  text-align: center;
`

const Space = styled.div`
  min-width: 32px;
`

const CIcon = styled(Icon)`
  cursor: pointer;
`

const PartItem = styled(Item)`
  padding-left: ${({ level }) => grid(level * 3)};
`
// #endregion styled

const MoveComponents = props => {
  const {
    autoSorted,
    bodyId,
    divisionId,
    groupInParts,
    isDisabled,
    isLoading,
    listOfParts: partsList, // tree list of parts inside body
    loadingParts,
    onReorder,
    onSearch,
    repeatChapters,
    selectedBookComponents, // in repeat case has only one element
    updatePlacement,
  } = props

  const [modalIsOpen, setIsOpen] = useState(false)
  const [collapsed, setCollapsed] = useState([])
  const [selectedOptions, setSelectedOptions] = useState([])
  const [selectedParentId, setSelectedParentId] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [showSearchResults, setShowSearchResults] = useState(false)

  const [showPartOnlyForDuplicates, setShowPartOnlyForDuplicates] = useState(
    true,
  )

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
  }, [partsList, modalIsOpen])

  const handleSelectPart = (partId, parentId = null) => {
    if (!repeatChapters) {
      setSelectedOptions([partId])
      setSelectedParentId(parentId)
    } else {
      const newVal = xor(selectedOptions, [partId])
      setSelectedOptions(newVal)
    }
  }

  const handleSearch = () => {
    onSearch({
      searchTerm,
      divisionId,
      repeatChapters,
      selectedRows: selectedBookComponents.map(bc => bc.id),
    })

    setShowSearchResults(true)
  }

  const handleClear = () => {
    setSearchTerm('')
    setShowSearchResults(false)
    setSelectedParentId(null)
    // setShowPartOnlyForDuplicates(false)
  }

  const handleCloseModal = () => {
    setSelectedOptions([])
    setIsOpen(false)
    setShowSearchResults(false)
    setSearchTerm('')
  }

  const handleCollapsePart = partId => {
    const newVal = xor(collapsed, [partId])
    setCollapsed(newVal)
  }

  const getChildrenIds = parentComponent => {
    if (!parentComponent.children.length) {
      return []
    }

    const childrenIds = parentComponent.children.map(p => p.id)

    return xor([
      ...childrenIds,
      ...parentComponent.children.map(p => getChildrenIds(p)).flat(1),
    ])
  }

  const handleRemoveChildren = () => {
    if (selectedBookComponents.length === 1) {
      return [selectedBookComponents[0].id]
    }

    const childrenIds = selectedBookComponents
      .map(bc => getChildrenIds(bc))
      .flat(1)

    const fullIds = selectedBookComponents.map(bc => bc.id)
    const filteredIds = fullIds.filter(f => !childrenIds.includes(f))
    return filteredIds
  }

  const handleRepeatTree = (fullParts, level = 0) => {
    return fullParts
      .map(parentPart => {
        return (
          <>
            <PartItem level={level}>
              {parentPart.parts.length > 0 ? (
                <CIcon
                  color="colorText"
                  onClick={() => handleCollapsePart(parentPart.id)}
                >
                  {collapsed.includes(parentPart.id)
                    ? 'chevron-right'
                    : 'chevron-down'}
                </CIcon>
              ) : (
                <Space />
              )}
              <Checkbox
                checked={selectedOptions.includes(parentPart.id)}
                label={
                  <span
                    dangerouslySetInnerHTML={{ __html: parentPart.title }}
                  />
                }
                name={parentPart.id}
                onClick={() => {
                  handleSelectPart(parentPart.id)
                }}
              />
            </PartItem>
            {parentPart.parts.length && !collapsed.includes(parentPart.id)
              ? handleRepeatTree(parentPart.parts, level + 1)
              : null}
          </>
        )
      })
      .filter(p => p)
  }

  const onlyPartsSelected = selectedBookComponents.every(bc => bc.isPart)

  const allSelectedChildrenHaveParents = selectedBookComponents
    .filter(f => !f.isPart)
    .every(c => c.parentId)

  return (
    <>
      <Button
        data-test-id={
          repeatChapters ? 'repeat-chapters-to' : 'move-chapters-to'
        }
        disabled={isDisabled || isLoading}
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
          {repeatChapters && (
            <>
              {bodyId && (
                <Item>
                  <Space />
                  <Label onClick={() => handleSelectPart(bodyId)}>
                    <Checkbox
                      checked={selectedOptions.includes(bodyId)}
                      options={[{ value: bodyId, label: 'Body' }]}
                    />
                    BODY
                  </Label>
                </Item>
              )}
              {partsList &&
                Array.isArray(partsList) &&
                handleRepeatTree(partsList)}
            </>
          )}
          {!repeatChapters && (
            <>
              {selectedBookComponents.length &&
                selectedBookComponents.map(item => (
                  <li key={item.title}>
                    <BookComponents>
                      {/* <Icon>minus</Icon> */}
                      <DisplayInlineEditor content={item.title} />
                    </BookComponents>
                  </li>
                ))}

              <br />

              <Item>
                <Label searchLabel>Search for the position:</Label>
              </Item>

              <Item>
                <SearchWrapper>
                  <Search
                    customSearchValue={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                    triggerSearch={handleSearch}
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

                {!loadingParts && showSearchResults && (
                  <ResultsLabel>
                    <span>Results:</span>
                    <Toggle
                      checked={showPartOnlyForDuplicates}
                      label="Show tags only for duplicates"
                      onClick={() =>
                        setShowPartOnlyForDuplicates(!showPartOnlyForDuplicates)
                      }
                    />
                  </ResultsLabel>
                )}

                {!loadingParts &&
                  showSearchResults &&
                  partsList &&
                  partsList.length === 0 && (
                    <NoResults>
                      There were no matches for your search terms
                    </NoResults>
                  )}

                {!loadingParts &&
                  showSearchResults &&
                  partsList &&
                  partsList.length > 0 &&
                  partsList.map(item => {
                    return (
                      <Result
                        key={item.key}
                        onClick={() => handleSelectPart(item.id, item.parentId)}
                        selected={
                          selectedOptions.includes(item.id) &&
                          selectedParentId === item.parentId
                        }
                      >
                        {item.componentType === 'part' && (
                          <Tag label="Part" size="small" />
                        )}
                        <Label>
                          <span
                            dangerouslySetInnerHTML={{
                              __html: item.title,
                            }}
                          />
                        </Label>
                        {(!showPartOnlyForDuplicates ||
                          (showPartOnlyForDuplicates && item.isDuplicate)) && (
                          <Tag
                            label={
                              item.parentTitle ? (
                                <>
                                  Within Part: <em>{item.parentTitle}</em>
                                </>
                              ) : (
                                <>Within Body</>
                              )
                            }
                            size="small"
                          />
                        )}
                      </Result>
                    )
                  })}
              </ResultsWrapper>
            </>
          )}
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
              {groupInParts && (
                <Button
                  data-test-id="move-into-target-metadata"
                  disabled={
                    isLoading ||
                    selectedOptions.length < 1 ||
                    !selectedOptions[0] ||
                    !partsList ||
                    partsList.length === 0 ||
                    !partsList
                      .filter(p => p.componentType === 'part')
                      .find(pL => pL.id === selectedOptions[0])
                  }
                  onClick={async () => {
                    await onReorder({
                      targetId: selectedOptions[0],
                      componentIds: handleRemoveChildren(),
                      action: 'inside',
                      partId: selectedParentId,
                    })

                    handleCloseModal()
                  }}
                  status="primary"
                  title="Select one or more parts to save"
                >
                  {isLoading ? 'Moving...' : 'Move inside'}
                </Button>
              )}

              <Button
                data-test-id="move-below-target-metadata"
                disabled={
                  isLoading ||
                  selectedOptions.length < 1 ||
                  !selectedOptions[0] ||
                  selectedOptions[0] === bodyId ||
                  (autoSorted &&
                    divisionId === bodyId &&
                    !(onlyPartsSelected || allSelectedChildrenHaveParents))
                }
                onClick={async () => {
                  await onReorder({
                    targetId: selectedOptions[0],
                    componentIds: handleRemoveChildren(),
                    action: 'below',
                    partId: selectedParentId,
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
                  selectedOptions[0] === bodyId ||
                  (autoSorted &&
                    divisionId === bodyId &&
                    !(onlyPartsSelected || allSelectedChildrenHaveParents))
                }
                onClick={async () => {
                  await onReorder({
                    targetId: selectedOptions[0],
                    componentIds: handleRemoveChildren(),
                    action: 'above',
                    partId: selectedParentId,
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
            onClick={handleCloseModal}
            outlined
            status="primary"
          >
            {isLoading ? 'Close' : 'Cancel'}
          </Button>
        </ModalFooter>
      </Modal>

      {isLoading && <FixedLoader title="Updating places..." />}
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
  isDisabled: PropTypes.bool,
  /** Boolean value defining if the form is saving or loading  */
  isLoading: PropTypes.bool,
  updatePlacement: PropTypes.func.isRequired,
  onReorder: PropTypes.func,
  onSearch: PropTypes.func.isRequired,
  bodyId: PropTypes.string,
  loadingParts: PropTypes.bool,
  groupInParts: PropTypes.bool,
  divisionId: PropTypes.string,
  autoSorted: PropTypes.bool,
}

MoveComponents.defaultProps = {
  selectedBookComponents: [],
  listOfParts: [],
  repeatChapters: false,
  isDisabled: false,
  isLoading: false,
  bodyId: null,
  loadingParts: false,
  groupInParts: false,
  divisionId: null,
  autoSorted: false,
  onReorder: null,
}

export default MoveComponents
