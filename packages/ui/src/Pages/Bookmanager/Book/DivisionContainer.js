/* eslint-disable no-debugger */
/* eslint-disable react/jsx-no-bind */
/* eslint-disable react/prop-types */
import React, { Component } from 'react'
import update from 'immutability-helper'
import { DropTarget } from 'react-dnd'
import BookComponentRow from './BookComponentRow'

class Container extends Component {
  constructor(props) {
    super(props)
    this.state = {
      bookComponents: props.bookComponents,
    }
  }

  static getDerivedStateFromProps(nextProps, prevState) {
    let updated = false
    nextProps.bookComponents.forEach(bc => {
      let found = false
      prevState.bookComponents.forEach(stateBc => {
        if (bc.id === stateBc.id) {
          found = true
          if (
            bc.status !== stateBc.status ||
            bc.versionName !== stateBc.versionName
          ) {
            updated = true
          }
        }
      })

      if (!found) updated = true
    })

    if (nextProps.bookComponents.length !== prevState.bookComponents.length) {
      updated = true
    }

    if (updated)
      return {
        bookComponents: nextProps.bookComponents,
      }

    return true
  }

  pushCard(bookComponent) {
    this.setState(
      update(this.state, {
        bookComponents: {
          $push: [bookComponent],
        },
      }),
    )
  }

  removeCard(index) {
    this.setState(
      update(this.state, {
        bookComponents: {
          $splice: [[index, 1]],
        },
      }),
    )
  }

  moveCard(dragIndex, hoverIndex) {
    const { bookComponents } = this.state
    const dragCard = bookComponents[dragIndex]

    this.setState(
      update(this.state, {
        bookComponents: {
          $splice: [
            [dragIndex, 1],
            [hoverIndex, 0, dragCard],
          ],
        },
      }),
    )
  }

  render() {
    const { bookComponents } = this.state
    const { connectDropTarget } = this.props
    const style = {
      minHeight: '100px',
    }
    return connectDropTarget(
      <div style={{ ...style }}>
        {bookComponents.map((bookComponent, i) => (
          <BookComponentRow
            index={i}
            key={bookComponent.id}
            listId={this.props.id}
            moveCard={this.moveCard.bind(this)}
            onRowClick={this.props.onRowClick}
            removeCard={this.removeCard.bind(this)}
            row={bookComponent}
            selectedRows={this.props.selectedRows}
            setSelectedRows={this.props.setSelectedRows}
          />
        ))}
      </div>,
    )
  }
}

const bookComponentTarget = {
  drop(props, monitor, component) {
    const { id } = props
    const sourceObj = monitor.getItem()
    if (id !== sourceObj.listId) component.pushCard(sourceObj.row)

    props.updateOrder(Object.assign({}, sourceObj, { listId: id }))
    return {
      listId: id,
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
