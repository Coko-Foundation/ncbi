import React, { useState, useCallback } from 'react'
import { DragSource } from 'react-dnd'
// import { Colors } from './Colors'

const style = {
  border: '1px dashed gray',
  padding: '0.5rem',
  margin: '0.5rem',
}
const SourceBoxRaw = ({
  color,
  children,
  isDragging,
  connectDragSource,
  forbidDrag,
  onToggleForbidDrag,
  title,
}) => {
  const opacity = isDragging ? 0.4 : 1
  const backgroundColor = 'lightgoldenrodyellow'

  return connectDragSource(
    <div
      style={{
        ...style,
        backgroundColor,
        opacity,
        cursor: forbidDrag ? 'default' : 'move',
      }}
    >
      <input
        checked={forbidDrag}
        onChange={onToggleForbidDrag}
        type="checkbox"
      />
      <small>{title}</small>
      {children}
    </div>,
  )
}

const SourceBox = DragSource(
  props => `${props.color}`,
  {
    canDrag: props => !props.forbidDrag,
    beginDrag: () => ({}),
  },
  (connect, monitor) => ({
    connectDragSource: connect.dragSource(),
    isDragging: monitor.isDragging(),
  }),
)(SourceBoxRaw)

const StatefulSourceBox = props => {
  const [forbidDrag, setForbidDrag] = useState(false)
  const handleToggleForbidDrag = useCallback(() => {
    setForbidDrag(!forbidDrag)
  }, [forbidDrag])
  return (
    <SourceBox
      {...props}
      forbidDrag={forbidDrag}
      onToggleForbidDrag={() => handleToggleForbidDrag()}
      //   title={props.title}
    />
  )
}
export default StatefulSourceBox
