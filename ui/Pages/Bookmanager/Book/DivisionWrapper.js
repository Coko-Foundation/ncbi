/* eslint-disable react/prop-types */
/* eslint-disable camelcase */

import React from 'react'
import styled from 'styled-components'

import { th, grid } from '@pubsweet/ui-toolkit'

import { Button, ButtonGroup, Checkbox } from '../../../components'
import Tree from '../Tree'

import {
  getDivisionFlatOrderedList,
  getTreeList,
} from '../bookManagerFunctions'

import transformData from '../transformData'

import PermissionsGate from '../../../common/PermissionsGate'

// #region styled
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
// #endregion styled

// const checkStrings = (str1 = '', str2 = '') => {
//   return str1.toLowerCase().includes(str2.toLowerCase())
// }

const gatherKeys = data => {
  return data.reduce((accumulated, current) => {
    let newKeys = [current.key]

    if (current.children && current.children.length > 0) {
      newKeys = [...newKeys, ...gatherKeys(current.children)]
    }

    return [...accumulated, ...newKeys]
  }, [])
}

const DivisionWrapper = props => {
  const {
    addPartFn,
    allowedStatusesToMove,
    book,
    canDragAndDrop,
    collapsed,
    onReorder,
    organizationId,
    section,
    selectAll,
    selectedRows,
    setSelectAll,
    setSelectedRows,
    showHeaderRightComponent,
  } = props

  const allSelected = selectAll[section.label] === true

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

  const handleCheck = nodes => {
    setSelectedRows(nodes)
  }

  const treeData = getTreeList(
    rootComponentsList.filter(x => !x.collapsed).map(c => c.id),
    book.bookComponents,
  )

  const data = transformData(
    treeData,
    0,
    null,
    book,
    organizationId,
    section.label,
  )

  let checkedKeys = []

  if (allSelected) {
    checkedKeys = gatherKeys(data)
  } else {
    checkedKeys = selectedRows.map(row => row.key)
  }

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
            </ButtonGroup>
          </Container>
        )}
      </DivisionHeader>

      <Tree
        canDrag={canDragAndDrop}
        checkedKeys={checkedKeys}
        data={data}
        maxNestingLevel={3}
        onCheck={handleCheck}
        onDrop={onReorder}
        statusesThatAllowRowMove={allowedStatusesToMove}
        // onLoadNestedData={onLoadData}
      />
    </Wrapper>
  )
}

export default DivisionWrapper
