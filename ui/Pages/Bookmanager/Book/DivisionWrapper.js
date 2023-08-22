/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable jsx-a11y/anchor-is-valid */
/* eslint-disable react/prop-types */
import React, { useState, useEffect } from 'react'
import styled from 'styled-components'
import { th, grid } from '@pubsweet/ui-toolkit'
import debounce from 'lodash/debounce'

import DivisionContainer from './DivisionContainer'
import Search from '../../../components/common/Search'
import { Button, ButtonGroup, Checkbox } from '../../../components'

import { getDivisionFlatOrderedList } from '../bookManagerFunctions'

import PermissionsGate from '../../../common/PermissionsGate'

const Wrapper = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;
`

const SelectAll = styled.div`
  align-items: center;
  display: flex;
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

const DivisionHeader = styled.div`
  border-bottom: 1px solid ${th('bottomBorderColor')};
  display: flex;
  padding: ${grid(1)};
  padding-left: ${grid(2)};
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
  isMoved,
}) => {
  const [selectedValue, setSelectedValue] = useState('')
  const [indexes, setIndexes] = useState([])
  const [currentIndex, setCurrentIndex] = useState(null)

  const rootComponentsList = React.useMemo(
    () =>
      getDivisionFlatOrderedList({
        division: section,
        fullBookComponents: book.bookComponents,
        collapsed,
      }).filter(x => !x.collapsed),
    [
      JSON.stringify(collapsed),
      JSON.stringify(book.bookComponents),
      JSON.stringify(section),
    ],
  )

  const handlesSearchCallback = React.useCallback(
    e => {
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
    },
    [selectedValue, rootComponentsList],
  )

  const handleSearchDivision = e => {
    setSelectedValue(e)

    if (e === '') {
      setIndexes([])
    } else {
      handlesSearchCallback(e)
    }
  }

  useEffect(() => {
    if (indexes && indexes.length > 0) {
      setCurrentIndex(indexes[0])
    } else {
      setCurrentIndex(null)
    }
  }, [JSON.stringify(indexes)])

  useEffect(() => {
    selectedValue !== '' && handlesSearchCallback(selectedValue)
  }, [JSON.stringify(collapsed)])

  return (
    <Wrapper>
      <DivisionHeader>
        <SelectAll>
          <Checkbox
            checked={selectAll[section.label]}
            label="Select all"
            name="selectAll"
            onClick={() =>
              setSelectAll({
                ...selectAll,
                [section.label]: !selectAll[section.label],
              })
            }
            value={selectAll}
          />
        </SelectAll>

        {showHeaderRightComponent(section) && (
          <Container>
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
          </Container>
        )}

        <Container onClick={e => e.stopPropagation()}>
          <Search
            id="header-search"
            name=""
            placeholder="Search"
            //   onChange={debounce(v => handleSearchDivision(v, section), 1000)}
            triggerSearch={debounce(v => {
              handleSearchDivision(v, section)
            }, 700)}
            type="text"
            value={selectedValue}
          />

          {selectedValue !== '' && (
            <Button
              disabled={indexes.length > 0 ? currentIndex === indexes[0] : true}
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
      </DivisionHeader>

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
        rootComponents={rootComponentsList.filter(x => !x.collapsed)}
        selectedRows={selectedRows}
        setCollapsedPart={setCollapsedPart}
        setPartIsOpen={setPartIsOpen}
        setPartModalValues={setModalValues}
        setSelectedRows={setSelectedRows}
        testId={section.label}
        updateOrder={handleUpdateOrder}
      />
    </Wrapper>
  )
}

export default DivisionWrapper
