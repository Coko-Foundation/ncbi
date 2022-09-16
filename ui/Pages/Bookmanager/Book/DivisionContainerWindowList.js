/* eslint-disable no-param-reassign */
/* eslint-disable react/destructuring-assignment */
/* eslint-disable react/prop-types */
import React, { Component, memo } from 'react'
import { DropTarget } from 'react-dnd'
import { VariableSizeList as List, areEqual } from 'react-window'
import { cloneDeep } from 'lodash'
import BookComponentRow from './BookComponentRow'
import Card from './Card'
import { Notification } from '../../../components'

import Row from './Row'

function countBookComponents(object, collapsed = []) {
  const clonedObj = cloneDeep(object)
  let total = 1

  clonedObj.children.forEach(child => {
    const isCollapsedChild = collapsed.includes(child.id)

    if (!isCollapsedChild) {
      let totalL1 = 1

      child.children.forEach(childL1 => {
        const isCollapsedChildL1 = collapsed.includes(childL1.id)

        if (isCollapsedChildL1) {
          childL1.childrenTotal = 1
          totalL1 += 1
        } else {
          const totalL2 = Number(childL1.children?.length) || 1

          totalL1 += totalL2

          childL1.childrenTotal = totalL1
          childL1.rootHeight = totalL1 * 89
        }
      })

      child.childrenTotal += totalL1
      total += totalL1
      totalL1 = 1
    } else {
      child.childrenTotal += 1
      total += 1
    }

    child.rootHeight = child.childrenTotal * 89
  })

  clonedObj.childrenTotal = collapsed.includes(object.id) ? 1 : total
  clonedObj.rootHeight = clonedObj.childrenTotal * 89
  return clonedObj
}

class Container extends Component {
  constructor(props) {
    super(props)
    this.inputField = React.createRef()
  }

  render() {
    let style = {
      minHeight: '80px',
    }

    const {
      connectDropTarget,
      rootComponents: root,
      book,
      setPartIsOpen,
      setPartModalValues,
      index,

      isOver,
      testId,
      canDragItemsInDivision,
      pushCard,
      collapsed,
      divisionName,
      dragComponent,
      divisionId,
      moveCard,
      onRowClick,
      pushOneLevelUp,
      removeCard,
      reorderPartComponent,
      selectedRows,
      setCardChild,
      setCollapsedPart,
      setSelectedRows,
      updateOrder,
      rowComponent = Row,
      allowedStatusesToMove,
      orderSetting,
      showTOCLabel,
    } = this.props

    if (isOver) {
      style = Object.assign(style, { border: '1px dashed grey' })
    }

    if (index) {
      this.inputField.current.scrollToItem(index, 'start')
    }

    const countedObject = root.map(el => countBookComponents(el, collapsed))

    const rowHeights = countedObject.map(x => {
      const rootHeight = 89 // todo: dynamic rows height
      return (collapsed || []).includes(x.id)
        ? rootHeight
        : (x.childrenTotal || 1) * rootHeight
    })

    const getItemSize = itemIndex => {
      return rowHeights[itemIndex]
    }

    const heightChangedHandle = thisIndex => {
      this.inputField.current.resetAfterIndex(thisIndex)
    }

    // eslint-disable-next-line no-shadow
    const Rows = memo(({ index: innerIndex, style }) => {
      const bookComponent = root[innerIndex]
      return (
        <BookComponentRow
          active={bookComponent.isActive ? 'active' : 'inactive'}
          allowedStatusesToMove={allowedStatusesToMove}
          book={book}
          canDragItemsInDivision={canDragItemsInDivision}
          changeSection={pushCard}
          collapsedParts={collapsed}
          divisionName={divisionName}
          dragComponent={dragComponent}
          highlight={index}
          index={innerIndex}
          key={`BookComponentRow${bookComponent.id}`}
          listId={divisionId}
          moveCard={moveCard}
          onRowClick={onRowClick}
          orderSetting={orderSetting}
          pushOneLevelUp={pushOneLevelUp}
          removeCard={removeCard}
          reorderPartComponent={reorderPartComponent}
          row={bookComponent}
          rowComponent={rowComponent}
          selectedRows={selectedRows}
          setCardChild={setCardChild}
          setCollapsed={itm => {
            heightChangedHandle(innerIndex)
            setCollapsedPart(itm)
          }}
          setPartIsOpen={setPartIsOpen}
          setPartModalValues={setPartModalValues}
          setSelectedRows={setSelectedRows}
          showTOCLabel={showTOCLabel}
          style={style}
          updateOrder={updateOrder}
        />
      )
    }, areEqual)

    return connectDropTarget(
      <div data-test-id={testId} style={{ ...style }}>
        <List
          className="List"
          // estimatedItemSize={getItemSize}
          height={Math.min(500, 89 * root.length)}
          itemCount={root.length}
          // itemSize={89}
          itemData={{
            root,
            updateOrder,
          }}
          itemSize={getItemSize}
          ref={this.inputField}
        >
          {Card}
        </List>
      </div>,
    )
  }
}

const bookComponentTarget = {
  drop(props, monitor, component) {
    const sourceObj = monitor.getItem()
    console.log(sourceObj, 'drop')

    if (sourceObj.listId !== component.props.divisionId) {
      Notification({
        type: 'danger',
        message: "Can't change divisions",
      })
    } else {
      props.updateOrder(sourceObj)
    }
  },
}

export default DropTarget(
  'BOOK_COMPONENT',
  bookComponentTarget,
  (connect, monitor) => ({
    canDrop: monitor.canDrop(),
    connectDropTarget: connect.dropTarget(),
    isOver: monitor.isOver(),
  }),
)(Container)
