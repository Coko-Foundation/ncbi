/* eslint-disable no-param-reassign */
/* eslint-disable consistent-return */
/* eslint-disable react/prop-types */

import React, { useImperativeHandle, useRef } from 'react'

import ContributorRow from './ContributorRow'

const Row = React.forwardRef((props, ref) => {
  const {
    arrayHelpers,
    columns,
    connectDragSource,
    connectDropTarget,
    disabled,
    index,
    item,
    name,
    addOption,
    ...rest
  } = props

  const elementRef = useRef(null)
  connectDragSource(elementRef)
  connectDropTarget(elementRef)

  useImperativeHandle(ref, () => ({
    getNode: () => elementRef.current,
  }))

  const deleteRow = () => arrayHelpers.remove(index)

  const columnData = columns.map(column => ({
    ...column,
    name: `${name}[${index}].${column.key}`,
    value: item[column.key],
  }))

  return (
    <ContributorRow
      addOption={addOption}
      arrayHelpers={arrayHelpers}
      disabled={disabled}
      dragRef={elementRef}
      fields={columnData}
      index={index}
      onDelete={deleteRow}
      {...rest}
    />
  )
})

export default Row
// export default DropTarget(
//   'Row',
//   {
//     hover(props, monitor, component) {
//       if (!component) {
//         return null
//       }

//       // node = HTML Div element from imperative API
//       const node = component.getNode()

//       if (!node) {
//         return null
//       }

//       const dragIndex = monitor.getItem().index
//       const hoverIndex = props.index

//       // Don't replace items with themselves
//       if (dragIndex === hoverIndex) {
//         return
//       }

//       // Determine rectangle on screen
//       const hoverBoundingRect = node.getBoundingClientRect()

//       // Get vertical middle
//       const hoverMiddleY =
//         (hoverBoundingRect.bottom - hoverBoundingRect.top) / 2

//       // Determine mouse position
//       const clientOffset = monitor.getClientOffset()
//       // Get pixels to the top
//       const hoverClientY = clientOffset.y - hoverBoundingRect.top

//       // Only perform the move when the mouse has crossed half of the items height
//       // When dragging downwards, only move when the cursor is below 50%
//       // When dragging upwards, only move when the cursor is above 50%
//       // Dragging downwards
//       if (dragIndex < hoverIndex && hoverClientY < hoverMiddleY) {
//         return
//       }

//       // Dragging upwards
//       if (dragIndex > hoverIndex && hoverClientY > hoverMiddleY) {
//         return
//       }

//       // Time to actually perform the action
//       props.moveCard(dragIndex, hoverIndex)
//       // Note: we're mutating the monitor item here!
//       // Generally it's better to avoid mutations,
//       // but it's good here for the sake of performance
//       // to avoid expensive index searches.
//       monitor.getItem().index = hoverIndex
//     },
//   },
//   connect => ({
//     connectDropTarget: connect.dropTarget(),
//   }),
// )(
//   DragSource(
//     'Row',
//     {
//       beginDrag: props => ({
//         id: props.id,
//         index: props.index,
//       }),
//     },
//     (connect, monitor) => ({
//       connectDragSource: connect.dragSource(),
//       isDragging: monitor.isDragging(),
//     }),
//   )(Row),
// )
