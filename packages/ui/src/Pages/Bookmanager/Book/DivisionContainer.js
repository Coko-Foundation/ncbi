/* eslint-disable no-unreachable */
/* eslint-disable no-unused-vars */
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
    console.log('push dc 2')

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
    console.log('move Card dc', dragIndex, hoverIndex)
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
      style = Object.assign(style, { border: '1px dashed grey' })
    }
    return connectDropTarget(
      <div data-test-id={this.props.testId} style={{ ...style }}>
        {bookComponents.map((bookComponent, i) =>
          // console.log(bookComponents, this.props.id)
          // debugger
          bookComponent.title ? (
            <>
              <BookComponentRow
                canDrag={this.props.canDrag}
                changeSection={this.props.pushCard}
                collapseAll={collapseAll}
                divisionName={this.props.divisionName}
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
    const targetRow = props?.row

    console.log('division drop')
    // eslint-disable-next-line no-unused-expressions
    // targetRow?.parentid
    //   ? props.props.reorderPartComponent(monitor.getItem(), targetRow, 0)
    //   : props.props.updateOrder(sourceObj)

    // console.log('change division drop', sourceObj)
  },
  hover(props, monitor, component) {
    const { divisionId } = props
    const sourceObj = monitor.getItem()
    const moveCordinates = monitor.getDifferenceFromInitialOffset()
    console.log('division hover', sourceObj.parentid, moveCordinates)
    if (sourceObj.parentid && moveCordinates.y === 0 && moveCordinates.x < 0) {
      console.log('division pushOneLevelUp', sourceObj.parentid, moveCordinates)

      props.pushOneLevelUp(sourceObj)
      return
    }
    return
    if (divisionId !== sourceObj.listId && props.bookComponents.length === 0) {
      sourceObj.index = props.bookComponents.length
      props.pushCard(sourceObj, 0, divisionId)
    }
    // eslint-disable-next-line no-useless-return
    return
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
