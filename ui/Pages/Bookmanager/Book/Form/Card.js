/* eslint-disable react/prop-types */
/* eslint-disable no-param-reassign */
/* eslint-disable consistent-return */
import React, { useImperativeHandle, useRef } from 'react'
import { DragSource, DropTarget } from 'react-dnd'
import { Field } from 'formik'
import { Icon } from '@pubsweet/ui'
import { th } from '@pubsweet/ui-toolkit'

import styled from 'styled-components'
import { TextFieldComponent, DeleteIcon } from '../../../../components'

const FlexRow = styled.div`
  align-items: center;
  display: flex;
  flex-flow: row nowrap;
  font-family: ${props => props.theme.fontInterface};
  justify-content: space-between;
  width: 100%;
`

const RowItemCounter = styled.div`
  align-items: center;
  display: flex;
  flex-flow: row nowrap;
  height: 36px;
  min-width: 50px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  width: 2%;
  word-break: break-word;
`

const RowItemDelete = styled.div`
  align-items: right;
  display: flex;
  flex-flow: row nowrap;
  margin-left: calc(${th('gridUnit')} * 2);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  width: 3%;
  word-break: break-word;
`

const RowItem = styled.div`
  display: flex;
  height: 36px;
  margin: 2px;
  min-width: 0px;
  padding: 0.5em;
  white-space: nowrap;
  word-break: break-word;
`

const UiTableField = styled(Field)`
  display: flex;
  flex-flow: row wrap;
  height: calc(${th('gridUnit')} * 4);
  width: ${props => props.width};

  input {
    display: block;
    width: 100%;
  }
`

const style = {
  cursor: 'move',
}

const Card = React.forwardRef(
  (
    {
      arrayHelpers,
      // item,
      index,
      name,
      // isDragging,
      connectDragSource,
      connectDropTarget,
    },
    ref,
  ) => {
    const elementRef = useRef(null)
    connectDragSource(elementRef)
    connectDropTarget(elementRef)

    // const opacity = isDragging ? 0 : 1
    useImperativeHandle(ref, () => ({
      getNode: () => elementRef.current,
    }))

    return (
      <div>
        <FlexRow>
          <RowItemCounter ref={elementRef} style={{ ...style }}>
            <Icon color="#686868" size="2">
              move
            </Icon>
            {index + 1}
          </RowItemCounter>
          <RowItem>
            <UiTableField name={`${name}[${index}].id`} type="hidden" />

            <UiTableField
              component={TextFieldComponent}
              name={`${name}[${index}].surname`}
              placeholder="Surname"
            />
          </RowItem>
          <RowItem>
            <UiTableField
              component={TextFieldComponent}
              name={`${name}[${index}].givenName`}
              placeholder="Given name"
            />
          </RowItem>
          <RowItem>
            <UiTableField
              component={TextFieldComponent}
              name={`${name}[${index}].suffix`}
              placeholder="Suffix"
            />
          </RowItem>
          <RowItem>
            <UiTableField
              component={TextFieldComponent}
              name={`${name}[${index}].degrees`}
              placeholder="Degrees"
            />
          </RowItem>
          <RowItem>
            <UiTableField
              component={TextFieldComponent}
              name={`${name}[${index}].affiliation`}
              placeholder="Affiliation"
            />
          </RowItem>
          <RowItem>
            <UiTableField
              component={TextFieldComponent}
              name={`${name}[${index}].role`}
              placeholder="Role"
            />
          </RowItem>
          <RowItem>
            <UiTableField
              component={TextFieldComponent}
              name={`${name}[${index}].email`}
              placeholder="Email"
            />
          </RowItem>
          <RowItemDelete>
            <DeleteIcon
              color="#fff"
              onClick={() => {
                arrayHelpers.remove(index)
              }}
            >
              trash-2
            </DeleteIcon>
          </RowItemDelete>
        </FlexRow>
      </div>
    )
  },
)

export default DropTarget(
  'Card',
  {
    hover(props, monitor, component) {
      if (!component) {
        return null
      }

      // node = HTML Div element from imperative API
      const node = component.getNode()

      if (!node) {
        return null
      }

      const dragIndex = monitor.getItem().index
      const hoverIndex = props.index

      // Don't replace items with themselves
      if (dragIndex === hoverIndex) {
        return
      }

      // Determine rectangle on screen
      const hoverBoundingRect = node.getBoundingClientRect()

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
      if (dragIndex < hoverIndex && hoverClientY < hoverMiddleY) {
        return
      }

      // Dragging upwards
      if (dragIndex > hoverIndex && hoverClientY > hoverMiddleY) {
        return
      }

      // Time to actually perform the action
      props.moveCard(dragIndex, hoverIndex)
      // Note: we're mutating the monitor item here!
      // Generally it's better to avoid mutations,
      // but it's good here for the sake of performance
      // to avoid expensive index searches.
      monitor.getItem().index = hoverIndex
    },
  },
  connect => ({
    connectDropTarget: connect.dropTarget(),
  }),
)(
  DragSource(
    'Card',
    {
      beginDrag: props => ({
        id: props.id,
        index: props.index,
      }),
    },
    (connect, monitor) => ({
      connectDragSource: connect.dragSource(),
      isDragging: monitor.isDragging(),
    }),
  )(Card),
)
