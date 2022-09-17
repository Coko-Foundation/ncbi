/* eslint-disable no-unused-expressions */
/* eslint-disable no-param-reassign */
/* eslint-disable react/destructuring-assignment */
/* eslint-disable react/prop-types */
import React, { Component } from 'react'
// import { DropTarget } from 'react-dnd'
import { VariableSizeList as List } from 'react-window'
// import { cloneDeep } from 'lodash'
import BookComponentRow from './BookComponentRow'
// import { Notification } from '../../../components'

// function countBookComponents(object, collapsed = []) {
//   const clonedObj = cloneDeep(object)
//   let total = 1
//   let rowHeights = clonedObj.componentType === 'part' ? 50 : 89

//   clonedObj.children.forEach(child => {
//     const isCollapsedChild = collapsed.includes(child.id)

//     if (!isCollapsedChild) {
//       let totalL1 = 1
//       const rowHeightL1 = child.componentType === 'part' ? 50 : 89
//       rowHeights += rowHeightL1

//       child.children.forEach(childL1 => {
//         const isCollapsedChildL1 = collapsed.includes(childL1.id)

//         if (isCollapsedChildL1) {
//           childL1.childrenTotal = 1
//           totalL1 += 1
//           // rowHeightL1 = rowHeightL1
//         } else {
//           const totalL2 = Number(childL1.children?.length) || 1

//           totalL1 += totalL2

//           childL1.childrenTotal = totalL1

//           const rowHeightL2 = childL1.componentType === 'part' ? 50 : 89
//           rowHeights += rowHeightL2
//         }
//       })

//       child.childrenTotal += totalL1
//       total += totalL1
//       totalL1 = 1
//     } else {
//       child.childrenTotal += 1
//       total += 1
//     }
//   })

//   clonedObj.childrenTotal = collapsed.includes(object.id) ? 1 : total
//   clonedObj.rootHeight = rowHeights
//   return clonedObj
// }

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
      rootComponents: root,
      book,
      setPartIsOpen,
      setPartModalValues,
      index,
      isMoved,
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
      allowedStatusesToMove,
      orderSetting,
      showTOCLabel,
    } = this.props

    if (isOver) {
      style = Object.assign(style, { border: '1px dashed grey' })
    }

    if (index) {
      this.inputField?.current?.scrollToItem(index, 'center')
    }

    // const countedObject = root.map(el => countBookComponents(el, collapsed))

    const rowHeights = root.map(x => {
      if (x.collapsed) return 0

      return x.componentType === 'part' ? 50 : 89
    })

    const getItemSize = itemIndex => {
      return rowHeights[itemIndex]
    }

    const heightChangedHandle = thisIndex => {
      this.inputField?.current?.resetAfterIndex(thisIndex)
    }

    isMoved && this.inputField?.current?.resetAfterIndex(index)

    // eslint-disable-next-line no-shadow
    const Rows = ({ index: innerIndex, style }) => {
      const bookComponent = root[innerIndex]
      if (bookComponent.collapsed) return null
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
          key={`BookComponentRow-${bookComponent.id}`}
          listId={divisionId}
          moveCard={moveCard}
          onRowClick={onRowClick}
          orderSetting={orderSetting}
          pushOneLevelUp={pushOneLevelUp}
          removeCard={removeCard}
          reorderPartComponent={reorderPartComponent}
          row={bookComponent}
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
          updateOrder={itm => {
            heightChangedHandle(innerIndex)
            updateOrder(itm)
          }}
        />
      )
    }

    return (
      <div data-test-id={testId} style={{ ...style }}>
        <List
          className="List"
          // estimatedItemSize={getItemSize}
          height={Math.min(500, 89 * root.length)}
          itemCount={root.length}
          // itemSize={89}
          itemKey={listIndex => {
            return `${root[listIndex].id}100`
          }}
          itemSize={getItemSize}
          ref={this.inputField}
        >
          {Rows}
        </List>
      </div>
    )
  }
}

// const bookComponentTarget = {
//   drop(props, monitor, component) {
//     const sourceObj = monitor.getItem()

//     if (sourceObj.listId !== component.props.divisionId) {
//       Notification({
//         type: 'danger',
//         message: "Can't change divisions",
//       })
//     } else {
//       props.updateOrder(sourceObj)
//     }
//   },
// }

export default Container
