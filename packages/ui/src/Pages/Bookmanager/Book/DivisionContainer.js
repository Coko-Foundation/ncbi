/* eslint-disable no-param-reassign */
/* eslint-disable no-debugger */
/* eslint-disable react/jsx-no-bind */
/* eslint-disable react/prop-types */
import React, { Component } from 'react'
import styled from 'styled-components'
import update from 'immutability-helper'
import { DropTarget } from 'react-dnd'
import BookComponentRow from './BookComponentRow'

const Line = styled.hr`
  border: 1px solid #0b65cb;
`
class Container extends Component {
  // eslint-disable-next-line no-useless-constructor
  constructor(props) {
    super(props)
    // this.state = { collapsed: false }
  }
  pushCard(bookComponent, index) {
    this.state.bookComponents.splice(index, 0, bookComponent.row)

    this.setState(
      update(this.state, {
        bookComponents: {
          $set: this.state.bookComponents,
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
    console.log('dragCard', dragCard)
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
    // const { bookComponents } = this.state
    const { connectDropTarget, bookComponents, collapseAll } = this.props
    let style = {
      minHeight: '80px',
    }
    if (this.props.isOver) {
      style = Object.assign(style, {
        // backgroundColor: '#0B65CB',
        // border: '2px solid #0B65CB',
        // opacity: 0.5,
        // margin: '10px',
      })
    }

    return connectDropTarget(
      <div data-test-id={this.props.testId} style={{ ...style }}>
        {/* {console.log(bookComponents)} */}
        {bookComponents.map((bookComponent, i) =>
          // console.log(bookComponents, this.props.id)
          // debugger
          bookComponent.title ? (
            <>
              <BookComponentRow
                canDrag={this.props.disableDnd}
                changeSection={this.props.pushCard}
                collapseAll={collapseAll}
                index={i}
                // key={bookComponent.id}
                listId={this.props.id}
                moveCard={this.props.moveCard}
                onRowClick={this.props.onRowClick}
                removeCard={this.props.removeCard}
                row={bookComponent}
                selectedRows={this.props.selectedRows}
                setSelectedRows={this.props.setSelectedRows}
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
    props.updateOrder(sourceObj)
  },
  hover(props, monitor, component) {
    const { id } = props
    const sourceObj = monitor.getItem()
    if (id !== sourceObj.listId && props.bookComponents.length === 0) {
      sourceObj.index = props.bookComponents.length
      props.pushCard(sourceObj, 0, id)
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
