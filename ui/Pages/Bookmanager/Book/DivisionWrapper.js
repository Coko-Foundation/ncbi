/* eslint-disable react/prop-types */
/* eslint-disable camelcase */

import React from 'react'
import styled from 'styled-components'
import get from 'lodash/get'

import { th, grid } from '@pubsweet/ui-toolkit'

import { Button, ButtonGroup, Checkbox } from '../../../components'
import Tree from '../Tree'

import {
  getDivisionFlatOrderedList,
  getTreeList,
  countComponents,
} from '../bookManagerFunctions'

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
    // collapseAll,
    collapsed,
    // handleCollapseAll,
    // handleDragComponent,
    // handleRowClick,
    // handleUpdateOrder,
    // isMoved,
    onReorder,
    organizationId,
    section,
    selectAll,
    selectedRows,
    // setCollapsedPart,
    // setModalValues,
    // setPartIsOpen,
    setSelectAll,
    setSelectedRows,
    showHeaderRightComponent,
  } = props

  // const [selectedValue, setSelectedValue] = useState('')
  // const [indexes, setIndexes] = useState([])
  // const [currentIndex, setCurrentIndex] = useState(null)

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

  // const handlesSearchCallback = React.useCallback(
  //   e => {
  //     setSelectedValue(e)
  //     const indx = []

  //     rootComponentsList.forEach((el, i) => {
  //       const { title, status, metadata } = el

  //       if (
  //         checkStrings(title, e) ||
  //         checkStrings(status, e) ||
  //         checkStrings(metadata?.filename, e)
  //       ) {
  //         indx.push(i)
  //       }

  //       return null
  //     })

  //     setIndexes(indx.filter(x => x === 0 || !!x))
  //   },
  //   [selectedValue, rootComponentsList],
  // )

  // useEffect(() => {
  //   if (indexes && indexes.length > 0) {
  //     setCurrentIndex(indexes[0])
  //   } else {
  //     setCurrentIndex(null)
  //   }
  // }, [JSON.stringify(indexes)])

  // useEffect(() => {
  //   selectedValue !== '' && handlesSearchCallback(selectedValue)
  // }, [JSON.stringify(collapsed)])

  const handleCheck = nodes => {
    setSelectedRows(nodes)
  }

  const treeData = getTreeList(
    rootComponentsList.filter(x => !x.collapsed).map(c => c.id),
    book.bookComponents,
  )

  const transformData = (data, level, parentId = null) => {
    return data.map(c => {
      const {
        assigneeErrors,
        metadata,
        issues,
        hasWarnings,
        id,
        componentType,
        status,
        updated,
        publishedDate,
        title,
        versionName,
        children,
        convertedFile,
        sourceFiles,
        divisionId,
        // parent,
      } = c

      const { filename, hideInTOC, chapter_number, url } = metadata

      const divisionName = section.label

      // #region show toc
      let showTOCLabel = false

      const tocStatusShow = [
        'conversion-errors',
        'loading-preview',
        'loading-errors',
        'tagging-errors',
        'preview',
        'published',
      ].includes(c.status)

      if (divisionName === 'body' && tocStatusShow) {
        const orderChaptersBy = book?.settings?.toc?.order_chapters_by

        if (orderChaptersBy === 'title') {
          showTOCLabel = get(c, 'title') === 'Untitled'
        } else if (orderChaptersBy === 'date_desc') {
          showTOCLabel = !(
            get(c, 'metadata.date_publication', null) ||
            get(c, 'metadata.date_updated', null) ||
            get(c, 'metadata.date_created', null)
          )
        } else if (orderChaptersBy !== 'manual' && c.componentType !== 'part') {
          // To get here, the order_chpaters_by === 'number'
          // so we need to check the existence of the chapter_number
          // in metadata AND that chapter_number endswith a number
          showTOCLabel = get(c, 'metadata.chapter_number')
          showTOCLabel = !showTOCLabel || !showTOCLabel.replace(/\D/g, '')
        }
      }
      // #endregion show toc

      // #region review data
      let reviewData = {}

      if (c.status === 'in-review') {
        if (c.reviewsResponse) {
          const approved = c.reviewsResponse.filter(
            item => item.decision === 'approve',
          ).length

          const revise = c.reviewsResponse.filter(
            item => item.decision === 'requestChanges',
          ).length

          reviewData = { approved, revise }
        }
      }
      // #endregion review data

      const isDuplicate =
        countComponents({
          type: c.componentType,
          id: c.id,
          bookComponents: book?.bookComponents || [],
        }) > 1

      const showAssigneeErrors =
        [
          'error',
          'submission-errors',
          'conversion-errors',
          'loading-errors',
        ].includes(c.status) && (c.assigneeErrors || []).length > 0

      let transformedChildren = []
      if (children) transformedChildren = transformData(children, level + 1, id)

      const href = `/organizations/${organizationId}/bookmanager/${book.id}/${c.bookComponentVersionId}#${c.parentId}`

      return {
        assigneeErrors,
        chapterNumber: chapter_number,
        children: transformedChildren,
        convertedFileStatus:
          convertedFile.length > 0 && convertedFile[0].status,
        divisionId,
        sourceFileStatus: sourceFiles.length > 0 && sourceFiles[0].status,
        filename,
        hasSourceFile: sourceFiles.length > 0,
        hasConvertedFile: convertedFile.length > 0,
        hasIssues: issues.length > 0,
        hasWarnings,
        href,
        id,
        isApproved: reviewData.approved,
        // isDropTarget,
        isDuplicate,
        isHiddenInTOC: hideInTOC,
        isMissingFromTOC: showTOCLabel,
        isPart: componentType === 'part',
        isUnderRevision: reviewData.revise,
        key: `${parentId ? `${parentId}.` : ''}${id}`,
        lastPublished: publishedDate,
        lastUpdated: updated,
        level,
        parentId,
        previewLink: url,
        showAssigneeErrors,
        status,
        title,
        version: versionName,
      }
    })
  }

  const data = transformData(treeData, 0)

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
              {/* <Button
                color="colorPrimaryDarker"
                onClick={handleCollapseAll}
                outline
                size="small"
              >
                {collapseAll ? 'Expand all' : 'Collapse all'}
              </Button> */}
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
