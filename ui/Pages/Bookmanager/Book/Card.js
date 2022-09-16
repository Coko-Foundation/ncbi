/* eslint-disable react/prop-types */
import React, { useMemo, useRef } from 'react'
import { useDrag, useDrop } from 'react-dnd'
import BookComponentRow from './BookComponentRow'

const baseStyle = {
  boxSizing: 'border-box',
  border: '1px dashed gray',
  padding: '0.5rem 1rem',
  marginBottom: 0,
  backgroundColor: 'white',
  cursor: 'move',
}

const Card = ({ index, style, data }) => {
  const card = data.root[index]

  // const bookComponent = card

  const { id, title } = card
  const { updateOrder } = data
  const ref = useRef(null)

  const [{ isDragging }, connectDrag] = useDrag({
    item: { id, type: 'BOOK_COMPONENT' },
    collect: monitor => {
      const result = {
        isDragging: monitor.isDragging(),
      }

      console.log(result)
      return result
    },
  })

  const [, connectDrop] = useDrop({
    accept: 'BOOK_COMPONENT',
    hover({ id: draggedId }) {
      console.log(draggedId, 'hover')

      if (draggedId !== id) {
        updateOrder(draggedId, id)
      }
    },
  })

  connectDrag(connectDrop(ref))
  const opacity = isDragging ? 0.5 : 1

  const containerStyle = useMemo(() => ({ ...baseStyle, ...style, opacity }), [
    opacity,
    style,
  ])

  return (
    <div ref={ref} style={containerStyle}>
      {title}
    </div>
  )
}

export default Card
