/* eslint-disable class-methods-use-this */
/* eslint-disable no-param-reassign */
/* eslint-disable no-debugger */
/* eslint-disable react/jsx-no-bind */
/* eslint-disable react/prop-types */
import React, { Component } from 'react'
import styled from 'styled-components'
// import update from 'immutability-helper'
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
    console.log('pushCard', bookComponent, index)

    // this.state.bookComponents.splice(index, 0, bookComponent.row)
    // this.setState(
    //   update(this.state, {
    //     bookComponents: {
    //       $set: this.state.bookComponents,
    //     },
    //   }),
    // )
  }

  removeCard(index) {
    console.log('removeCard')

    // this.setState(
    //   update(this.state, {
    //     bookComponents: {
    //       $splice: [[index, 1]],
    //     },
    //   }),
    // )
  }

  // eslint-disable-next-line class-methods-use-this
  moveCard(dragIndex, hoverIndex) {
    console.log('moveCard', dragIndex, hoverIndex)
    // const { bookComponents } = this.state
    // const dragCard = bookComponents[dragIndex]
    // this.setState(
    //   update(this.state, {
    //     bookComponents: {
    //       $splice: [
    //         [dragIndex, 1],
    //         [hoverIndex, 0, dragCard],
    //       ],
    //     },
    //   }),
    // )
  }

  render() {
    // const { bookComponents } = this.state
    const { connectDropTarget, bookComponents, collapseAll } = this.props
    let style = {
      minHeight: '80px',
    }
    if (this.props.isOver) {
      style = Object.assign(style, {})
    }

    return connectDropTarget(
      <div data-test-id={this.props.testId} style={{ ...style }}>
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
                key={bookComponent.id}
                listId={this.props.divisionId}
                moveCard={this.props.moveCard}
                onRowClick={this.props.onRowClick}
                removeCard={this.props.removeCard}
                row={bookComponent}
                selectedRows={this.props.selectedRows}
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
    // const sourceObj = monitor.getItem()
    // props.updateOrder(sourceObj)
    const sourceObj = monitor.getItem()
    console.log('change division drop', sourceObj)
  },
  hover(props, monitor, component) {
    const { divisionId } = props
    console.log(props)
    const sourceObj = monitor.getItem()
    console.log('change division hover', sourceObj)
    if (divisionId !== sourceObj.listId && props.bookComponents.length === 0) {
      sourceObj.index = props.bookComponents.length
      props.pushCard(sourceObj, 0, divisionId)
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
