/* eslint-disable no-restricted-syntax */
/* eslint-disable no-labels */
/* eslint-disable no-unused-labels */
/* eslint-disable no-unused-expressions */
/* eslint-disable no-param-reassign */
/* eslint-disable react/no-find-dom-node */
/* eslint-disable react/prop-types */
import React, { Component } from 'react'
// import { findDOMNode } from 'react-dom'
import _ from 'lodash'
// import { DragSource, DropTarget } from 'react-dnd'
// import flow from 'lodash/flow'
// import ConstantsContext from '../../../../../client/app/constantsContext'
import Row from './Row'

class BookComponentRow extends Component {
  // eslint-disable-next-line no-useless-constructor
  constructor(props) {
    super(props)
    this.state = { collapsed: false }
  }

  componentDidUpdate(prevProps) {
    // Typical usage (don't forget to compare props):
    if (this.props.collapseAll !== prevProps.collapseAll) {
      // eslint-disable-next-line react/no-did-update-set-state
      this.setState(state => ({
        collapsed: this.props.collapseAll,
      }))
    }
  }

  check = selectedItem => {
    this.props.setSelectedRows([...this.props.selectedRows, selectedItem])
  }
  unCheck = selectedItem => {
    const selectedRows = [...this.props.selectedRows]
    selectedRows.splice(
      selectedRows.findIndex(x => x.id === selectedItem.id),
      1,
    )
    this.props.setSelectedRows(selectedRows)
  }

  render() {
    const {
      row,
      // connectDropTarget,
      // connectDragSource,
      onRowClick,
      index,
    } = this.props

    const setCollapsed = () => {
      this.setState(state => ({
        collapsed: !state.collapsed,
      }))
    }
    row.componentType === 'part' ? (row.onRowClick = null) : null

    return (
      <Row
        canDrag
        check={this.check}
        // changeSection={this.props.changeSection}
        collapsed={this.state.collapsed}
        index={index}
        key={row.id}
        listId={this.props.listId}
        onRowClick={row.componentType === 'part' ? null : onRowClick}
        props={this.props}
        // props={this.props}
        row={row}
        selectedRows={this.props.selectedRows}
        setCollapsed={setCollapsed}
        unCheck={this.unCheck}
      >
        {row.children &&
          _.map(row.children, rowL1 => (
            <>
              {rowL1.componentType === 'part' ? (row.onRowClick = null) : null}
              <Row
                canDrag
                changeSection={this.props.changeSection}
                check={this.check}
                listId={rowL1.id}
                marginChildren="30px"
                onRowClick={rowL1.componentType === 'part' ? null : onRowClick}
                props={this.props}
                row={rowL1}
                selectedRows={this.props.selectedRows}
                unCheck={this.unCheck}
              >
                {rowL1.children &&
                  _.map(rowL1.children, rowL2 => (
                    <div>
                      <Row
                        changeSection={this.props.changeSection}
                        check={this.check}
                        listId={rowL2.id}
                        marginChildren="60px"
                        onRowClick={
                          rowL2.componentType === 'part' ? null : onRowClick
                        }
                        props={this.props}
                        row={rowL2}
                        selectedRows={this.props.selectedRows}
                        unCheck={this.unCheck}
                      />
                    </div>
                  ))}
              </Row>
            </>
          ))}
      </Row>
    )
  }
}
export default BookComponentRow

// const cardSource = {
//   beginDrag(props) {
//     return {
//       index: props.index,
//       listId: props.listId,
//       row: cloneDeep(props.row),
//     }
//   },
//   canDrag(props, monitor) {
//     return props.canDrag
//   },

//   // endDrag(props, monitor) {
//   //   const item = monitor.getItem()
//   //   const dropResult = monitor.getDropResult()

//   //   console.log(item, dropResult)
//   //   // if (dropResult && dropResult.listId !== item.listId) {
//   //   //   props.removeCard(item.index)
//   //   // }
//   // },
// }

// const cardTarget = {
//   hover(props, monitor, component) {
//     const dragIndex = monitor.getItem().index
//     const hoverIndex = props.index
//     const sourceListId = monitor.getItem().listId

//     // Don't replace items with themselves
//     if (dragIndex === hoverIndex && sourceListId === props.listId) {
//       return
//     }

//     // Determine rectangle on screen
//     const hoverBoundingRect = findDOMNode(component).getBoundingClientRect()

//     // Get vertical middle
//     const hoverMiddleY1 =
//       (hoverBoundingRect.bottom - hoverBoundingRect.top) / 2 - 10
//     const hoverMiddleY2 =
//       (hoverBoundingRect.bottom - hoverBoundingRect.top) / 2 + 10

//     // Determine mouse position
//     const clientOffset = monitor.getClientOffset()

//     // Get pixels to the top
//     const hoverClientY = clientOffset.y - hoverBoundingRect.top

//     if (sourceListId !== props.listId) {
//       let updateIndex =
//         hoverClientY > hoverMiddleY1
//           ? component.props.index + 1
//           : component.props.index - 1
//       updateIndex = updateIndex < 0 ? 0 : updateIndex
//       monitor.getItem().index = updateIndex

//       component.props.changeSection(
//         monitor.getItem(),
//         updateIndex,
//         props.listId,
//       )
//       return
//     }

//     // Only perform the move when the mouse has crossed half of the items height
//     // When dragging downwards, only move when the cursor is below 50%
//     // When dragging upwards, only move when the cursor is above 50%
//     // console.log(
//     //   '---',
//     //   dragIndex,
//     //   hoverIndex,
//     //   monitor.getItem().row.componentType,
//     //   props?.row?.componentType,
//     //   hoverClientY,
//     //   hoverMiddleY1,
//     // )
//     // Dragging downwards
//     if (dragIndex < hoverIndex && hoverClientY < hoverMiddleY1) {
//       return
//     }

//     // Dragging upwards
//     if (dragIndex > hoverIndex && hoverClientY > hoverMiddleY2) {
//       return
//     }

//     // Time to actually perform the action
//     if (props.listId === sourceListId) {
//       if (props?.row?.componentType === 'part') {
//         monitor.getItem().row.parentid = props?.row.id
//         monitor.getItem().row.partId = props?.row.id
//         props.row.bookComponents.push(monitor.getItem().row.id)
//         console.log(monitor.getItem())
//         // props.moveCard()
//       } else {
//         props.moveCard(dragIndex, hoverIndex)
//       }
//       // debugger

//       // Note: we're mutating the monitor item here!
//       // Generally it's better to avoid mutations,
//       // but it's good here for the sake of performance
//       // to avoid expensive index searches.
//       monitor.getItem().index = hoverIndex
//     }
//   },
// }

// export default flow(
//   DropTarget('BOOK_COMPONENT', cardTarget, connect => ({
//     connectDropTarget: connect.dropTarget(),
//   })),
//   DragSource('BOOK_COMPONENT', cardSource, (connect, monitor) => ({
//     connectDragSource: connect.dragSource(),
//     isDragging: monitor.isDragging(),
//   })),
// )(BookComponentRow)
