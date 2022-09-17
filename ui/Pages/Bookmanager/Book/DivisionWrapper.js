/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable jsx-a11y/anchor-is-valid */
/* eslint-disable react/prop-types */
import React, { useState, useEffect } from 'react'
import styled from 'styled-components'
import { th } from '@pubsweet/ui-toolkit'
import debounce from 'lodash/debounce'
import DivisionContainer from './DivisionContainer'
import { Accordion, Button, ButtonGroup, Checkbox } from '../../../components'
import Search from '../../../components/common/Search'

import {
  //   getTreeList,
  getDivisionFlatOrderedList,
} from '../bookManagerFunctions'

import PermissionsGate from '../../../common/PermissionsGate'

const SelectAll = styled.div`
  border-bottom: 1px solid ${th('colorGreyLight')};
  padding: ${th('gridUnit')};
  padding-left: calc(${th('gridUnit')}*2);
`

const Container = styled.div`
  align-content: center;
  align-items: center;
  display: flex;
  justify-content: center;
  margin-left: 16px;

  button {
    align-content: 'center';
    display: flex;
    height: 35px;
    justify-content: 'center';
  }
`

const checkStrings = (str1 = '', str2 = '') => {
  return str1.toLowerCase().includes(str2.toLowerCase())
}

const DivisionWrapper = ({
  book,
  section,
  showHeaderRightComponent,
  addPartFn,
  handleCollapseAll,
  collapseAll,
  selectAll,
  setSelectAll,
  allowedStatusesToMove,
  canDragItemsInDivision,
  handleDragComponent,
  setCollapsedPart,
  setModalValues,
  handleUpdateOrder,
  selectedRows,
  setSelectedRows,
  collapsed,
  handleRowClick,
  setPartIsOpen,
  treeList,
  isMoved,
}) => {
  const [selectedValue, setSelectedValue] = useState('')
  const [indexes, setIndexes] = useState([])
  const [isSearching, setIsSearching] = useState(false)
  const [currentIndex, setCurrentIndex] = useState(null)

  //   const treeListDivision = getTreeList(section.bookComponents, treeList) || []

  const rootComponentsList = getDivisionFlatOrderedList({
    division: section,
    fullBookComponents: book.bookComponents,
  })

  const handleSearchDivision = e => {
    setSelectedValue(e)

    if (e === '') {
      setIndexes([])
    } else {
      setIsSearching(true)
      const indx = []

      rootComponentsList.forEach((el, i) => {
        const { title, status, metadata } = el

        if (
          checkStrings(title, e) ||
          checkStrings(status, e) ||
          checkStrings(metadata?.filename, e)
        ) {
          indx.push(i)
        }

        return null
      })

      setIndexes(indx.filter(x => x === 0 || !!x))

      setIsSearching(false)
    }
  }

  useEffect(() => {
    if (indexes && indexes.length > 0) {
      setCurrentIndex(indexes[0])
    } else {
      setCurrentIndex(null)
    }
  }, [JSON.stringify(indexes)])

  return (
    <Accordion
      headerRightComponent={
        <>
          {showHeaderRightComponent(section) && (
            <ButtonGroup>
              <PermissionsGate scopes={['add-part']}>
                <Button
                  data-test-id="addBookPart"
                  icon="plus"
                  onClick={addPartFn}
                  primary
                  size="small"
                >
                  Add Part
                </Button>
              </PermissionsGate>
              <Button
                color="colorPrimaryDarker"
                onClick={handleCollapseAll}
                outline
                size="small"
              >
                {collapseAll ? 'Expand all' : 'Collapse all'}
              </Button>
            </ButtonGroup>
          )}

          <Container onClick={e => e.stopPropagation()}>
            <Search
              id="header-search"
              name=""
              //   onChange={debounce(v => handleSearchDivision(v, section), 1000)}
              placeholder="Search"
              triggerSearch={debounce(v => {
                handleSearchDivision(v, section)
              }, 700)}
              type="text"
            />

            {selectedValue !== '' && (
              <Button
                disabled={
                  indexes.length > 0 ? currentIndex === indexes[0] : true
                }
                onClick={e => {
                  e.stopPropagation()
                  const inx = indexes.findIndex(i => i === currentIndex)
                  setCurrentIndex(indexes[inx - 1])
                }}
                outline
                status="primary"
              >
                Previous
              </Button>
            )}
            {selectedValue !== '' && (
              <Button
                disabled={
                  indexes.length > 0
                    ? currentIndex === indexes[indexes.length - 1]
                    : true
                }
                onClick={e => {
                  e.stopPropagation()
                  const inx = indexes.findIndex(i => i === currentIndex)
                  setCurrentIndex(indexes[inx + 1])
                }}
                outline
                status="primary"
              >
                Next
              </Button>
            )}
            {isSearching && 'Searching'}
            {selectedValue !== '' && indexes.length === 0 && (
              <small>
                <i>No results found</i>
              </small>
            )}
            {selectedValue !== '' && indexes.length > 0 && (
              <small>
                <i>{indexes.length} results</i>
              </small>
            )}
          </Container>
        </>
      }
      key="acc_1"
      label={section.label.replace(/([a-z0-9])([A-Z])/g, '$1 $2')}
      section={section}
      startExpanded
    >
      {section.label === 'body' && (
        <SelectAll>
          <Checkbox
            checked={selectAll}
            label="Select all"
            name="selectAll"
            onClick={() => setSelectAll(!selectAll)}
            value={selectAll}
          />
        </SelectAll>
      )}

      <DivisionContainer
        allowedStatusesToMove={allowedStatusesToMove}
        book={book}
        canDragItemsInDivision={canDragItemsInDivision}
        // bookComponents={getTreeList(section.bookComponents, treeList)}
        collapsed={collapsed}
        divisionId={section.id}
        divisionName={section.label}
        dragComponent={handleDragComponent}
        id={section.id}
        index={currentIndex}
        isMoved={isMoved}
        key={`division${section.id}`}
        onRowClick={item => handleRowClick(item)}
        rootComponents={rootComponentsList}
        selectedRows={selectedRows}
        setCollapsedPart={setCollapsedPart}
        setPartIsOpen={setPartIsOpen}
        setPartModalValues={setModalValues}
        setSelectedRows={setSelectedRows}
        testId={section.label}
        updateOrder={handleUpdateOrder}
      />
    </Accordion>
  )
}

export default DivisionWrapper
