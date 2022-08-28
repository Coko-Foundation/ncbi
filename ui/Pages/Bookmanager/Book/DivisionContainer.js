/* eslint-disable react/destructuring-assignment */
/* eslint-disable react/prop-types */
import React, { Component } from 'react'
import { DropTarget } from 'react-dnd'
// import { FixedSizeList as List } from 'react-window'
import BookComponentRow from './BookComponentRow'
import { Notification } from '../../../components'

import Row from './Row'

class Container extends Component {
  render() {
    const {
      connectDropTarget,
      rootComponents,
      book,
      setPartIsOpen,
      setPartModalValues,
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

    // const root = rootComponents.filter(r => r)

    // eslint-disable-next-line no-shadow
    // const Rows = ({ index, style }) => {
    //   const bookComponent = root[index]
    //   return (
    //     <BookComponentRow
    //       allowedStatusesToMove={allowedStatusesToMove}
    //       book={book}
    //       canDragItemsInDivision={canDragItemsInDivision}
    //       changeSection={pushCard}
    //       collapsedParts={collapsed}
    //       divisionName={divisionName}
    //       dragComponent={dragComponent}
    //       index={index}
    //       key={`BookComponentRow${bookComponent.id}`}
    //       listId={divisionId}
    //       moveCard={moveCard}
    //       onRowClick={onRowClick}
    //       orderSetting={orderSetting}
    //       pushOneLevelUp={pushOneLevelUp}
    //       removeCard={removeCard}
    //       reorderPartComponent={reorderPartComponent}
    //       row={bookComponent}
    //       rowComponent={rowComponent}
    //       selectedRows={selectedRows}
    //       setCardChild={setCardChild}
    //       setCollapsed={setCollapsedPart}
    //       setPartIsOpen={setPartIsOpen}
    //       setPartModalValues={setPartModalValues}
    //       setSelectedRows={setSelectedRows}
    //       showTOCLabel={showTOCLabel}
    //       style={style}
    //       updateOrder={updateOrder}
    //     />
    //   )
    // }

    // return connectDropTarget(
    //   <div data-test-id={testId} style={{ ...style }}>
    //     <List
    //       className="List"
    //       height={500}
    //       itemCount={root.length}
    //       itemSize={89}
    //     >
    //       {Rows}
    //     </List>
    //   </div>,
    // )

    return connectDropTarget(
      <div data-test-id={testId} style={{ ...style }}>
        {rootComponents.map(
          (bookComponent, i) =>
            bookComponent.title && (
              <BookComponentRow
                allowedStatusesToMove={allowedStatusesToMove}
                book={book}
                canDragItemsInDivision={canDragItemsInDivision}
                changeSection={pushCard}
                collapsedParts={collapsed}
                divisionName={divisionName}
                dragComponent={dragComponent}
                index={i}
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
                updateOrder={updateOrder}
              />
            ),
        )}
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
