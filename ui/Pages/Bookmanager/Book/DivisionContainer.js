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
    if (this.props.isOver) {
      style = Object.assign(style, { border: '1px dashed grey' })
    }
    return connectDropTarget(
      <div data-test-id={this.props.testId} style={{ ...style }}>
        {bookComponents.map((bookComponent, i) =>
          bookComponent.title ? (
            <>
              <BookComponentRow
                book={book}
                canDrag={this.props.canDrag}
                changeSection={this.props.pushCard}
                // collapseAll={collapseAll}
                collapsedParts={this.props.collapsed}
                divisionName={this.props.divisionName}
                dragComponent={this.props.dragComponent}
                index={i}
                key={`BookComponentRow${bookComponent.id}`}
                listId={this.props.divisionId}
                moveCard={this.props.moveCard}
                onRowClick={this.props.onRowClick}
                pushOneLevelUp={this.props.pushOneLevelUp}
                removeCard={this.props.removeCard}
                reorderPartComponent={this.props.reorderPartComponent}
                row={bookComponent}
                selectedRows={this.props.selectedRows}
                setCardChild={this.props.setCardChild}
                setCollapsed={this.props.setCollapsedPart}
                setSelectedRows={this.props.setSelectedRows}
                updateOrder={this.props.updateOrder}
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
