/* eslint-disable react/destructuring-assignment */
/* eslint-disable react/prop-types */
import React, { Component } from 'react'
import styled from 'styled-components'
import { DropTarget } from 'react-dnd'
import BookComponentRow from './BookComponentRow'
import { Notification } from '../../../components'

const Line = styled.hr`
  border: 1px solid #0b65cb;
`
class Container extends Component {
  // eslint-disable-next-line no-useless-constructor
  constructor(props) {
    super(props)
  }

  render() {
    const { connectDropTarget, bookComponents, book } = this.props
    let style = {
      minHeight: '80px',
    }
    const {
      isOver,
      testId,
      canDrag,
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
    } = this.props
    if (isOver) {
      style = Object.assign(style, { border: '1px dashed grey' })
    }

    return connectDropTarget(
      <div data-test-id={testId} style={{ ...style }}>
        {bookComponents.map((bookComponent, i) =>
          bookComponent.title ? (
            <>
              <BookComponentRow
                book={book}
                canDrag={canDrag}
                changeSection={pushCard}
                collapsedParts={collapsed}
                divisionName={divisionName}
                dragComponent={dragComponent}
                index={i}
                key={`BookComponentRow${bookComponent.id}`}
                listId={divisionId}
                moveCard={moveCard}
                onRowClick={onRowClick}
                pushOneLevelUp={pushOneLevelUp}
                removeCard={removeCard}
                reorderPartComponent={reorderPartComponent}
                row={bookComponent}
                selectedRows={selectedRows}
                setCardChild={setCardChild}
                setCollapsed={setCollapsedPart}
                setSelectedRows={setSelectedRows}
                updateOrder={updateOrder}
              />
            </>
          ) : (
            <Line />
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
      sourceObj.listId = component.props.divisionId
      if (sourceObj.row.componentType === 'part') {
        Notification({ type: 'danger', message: "Can't change parts division" })
      } else {
        props.updateOrder(sourceObj)
      }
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
