/* eslint-disable no-plusplus */
/* eslint-disable no-debugger */
/* eslint-disable no-param-reassign */
/* eslint-disable react/prop-types */
import React, { useRef } from 'react'
import styled from 'styled-components'
import { useDrag, useDrop } from 'react-dnd'

const ItemTypes = {
  BOOK_COMPONENT: 'bookComponent',
}

const GrabIcon = styled.div`
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  padding-left: 1rem;
  :hover {
    cursor: grab;
  }
}
`

const BookComponentStyled = styled.div`
  background-color: white;
  border: 1px dashed gray;
  cursor: move;
  display: flex;
  height: 60px;
  margin-bottom: 0.5rem;
  /* padding: 0.5rem 1rem; */
  opacity: ${props => props.opacity};

  :hover {
    cursor: pointer;
    background: rgba(244, 244, 244, 0.71);
  }
`

const Column = styled.div`
  flex: 0 0 ${props => props.width || '100px'};
  display: flex;
  justify-content: center;
  flex-direction: column;
  text-align: left;
  padding: 0 0.5em;
  margin: 0px;
}
`

const CenterSpan = styled.span`
  margin: auto;
`

const ColumnTitle = styled.div`
  flex: 1 1;
  display: flex;
  justify-content: center;
  flex-direction: column;
  text-align: left;
  padding: 0 0.5em;
  margin: 0px;
}
`

const arrayMove = (arr, oldIndex, newIndex) => {
  if (newIndex >= arr.length) {
    let k = newIndex - arr.length + 1
    while (k--) {
      arr.push(undefined)
    }
  }
  arr.splice(newIndex, 0, arr.splice(oldIndex, 1)[0])
  return arr
}

export default ({
  index,
  group,
  moveItem,
  bookComponentsOrder,
  createPlaceholder,
  row,
  onRowClick,
  endDrop,
}) => {
  const ref = useRef(null)
  const [, drop] = useDrop({
    accept: ItemTypes.BOOK_COMPONENT,
    drop(item, monitor) {
      // moveItem(item, index)
    },
    hover(item, monitor) {
      if (!ref.current) {
        return
      }
      const dragIndex = item.index
      const hoverIndex = index
      // Don't replace items with themselves
      // if (group === item.group) {
      if (dragIndex === hoverIndex) {
        return
      }
      // }
      // Determine rectangle on screen
      const hoverBoundingRect = ref.current?.getBoundingClientRect()
      // Get vertical middle
      const hoverMiddleY =
        (hoverBoundingRect.bottom - hoverBoundingRect.top) / 2
      // Determine mouse position
      const clientOffset = monitor.getClientOffset()
      // Get pixels to the top
      const hoverClientY = clientOffset.y - hoverBoundingRect.top
      // Only perform the move when the mouse has crossed half of the items height
      // When dragging downwards, only move when the cursor is below 50%
      // When dragging upwards, only move when the cursor is above 50%
      // Dragging downwards
      // console.log(group, item.group)
      // if (group === item.group) {
      if (dragIndex < hoverIndex && hoverClientY < hoverMiddleY) {
        return
      }
      // Dragging upwards
      if (dragIndex > hoverIndex && hoverClientY > hoverMiddleY) {
        return
      }
      // }
      // Time to actually perform the action
      createPlaceholder(hoverIndex, item)
      // Note: we're mutating the monitor item here!
      // Generally it's better to avoid mutations,
      // but it's good here for the sake of performance
      // to avoid expensive index searches.
      item.bookComponentsOrder = arrayMove(
        item.bookComponentsOrder,
        item.index,
        hoverIndex,
      )
      item.index = hoverIndex
    },
  })

  const [{ isDragging }, drag, preview] = useDrag({
    collect: monitor => ({
      isDragging: monitor.isDragging(),
    }),
    end: (dropResult, monitor) => {
      const item = monitor.getItem()
      const didDrop = monitor.didDrop()
      endDrop(item, didDrop)
    },
    item: {
      bookComponentsOrder,
      group,
      index,
      originalPlace: { divisionId: row.divisionId, group, id: index },
      row,
      type: ItemTypes.BOOK_COMPONENT,
    },
  })
  const opacity = isDragging ? 0 : 1
  drag(drop(ref))

  return (
    <BookComponentStyled onClick={onRowClick} opacity={opacity} ref={preview}>
      <GrabIcon ref={ref}>
        <svg height="24" margin="auto" viewbox="0 0 24 24" width="24">
          <path d="M20 9H4v2h16V9zM4 15h16v-2H4v2z" />
        </svg>
      </GrabIcon>
      <ColumnTitle>{row.title}</ColumnTitle>
      <Column>
        {' '}
        <CenterSpan>{row.versionName}</CenterSpan>
      </Column>
      <Column width="150px">
        <CenterSpan>-</CenterSpan>
      </Column>
      <Column>
        <CenterSpan>Previewing</CenterSpan>
      </Column>
      <Column width="200px">{row.updated}</Column>
    </BookComponentStyled>
  )
}
