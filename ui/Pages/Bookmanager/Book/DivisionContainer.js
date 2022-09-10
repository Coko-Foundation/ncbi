/* eslint-disable react/destructuring-assignment */
/* eslint-disable react/prop-types */
import React, { Component, memo } from 'react'
import { DropTarget } from 'react-dnd'
import { FixedSizeList as List, areEqual } from 'react-window'
import BookComponentRow from './BookComponentRow'
import { Notification } from '../../../components'

import Row from './Row'

class Container extends Component {
  constructor(props) {
    super(props)
    this.inputField = React.createRef()
  }

  render() {
    const {
      connectDropTarget,
      rootComponents,
      book,
      setPartIsOpen,
      setPartModalValues,
      index,
    } = this.props

    let style = {
      minHeight: '80px',
    }

    const {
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

    const root = rootComponents.filter(r => r)

    if (index) {
      this.inputField.current.scrollToItem(index, 'start')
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
          setCollapsed={setCollapsedPart}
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
          height={Math.min(500, 89 * root.length)}
          itemCount={root.length}
          itemSize={89}
          ref={this.inputField}
        >
          {Rows}
        </List>
      </div>,
    )
  }
}

const bookComponentTarget = {
  drop(props, monitor, component) {
    const sourceObj = monitor.getItem()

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
