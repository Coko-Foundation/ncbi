/* eslint-disable react/prop-types */
/* eslint-disable no-param-reassign */
/* eslint-disable consistent-return */
import React, { useImperativeHandle, useRef } from 'react'
import { DragSource, DropTarget } from 'react-dnd'
import { Field } from 'formik'
import { TextField as uiTextField, Icon } from '@pubsweet/ui'
import { th } from '@pubsweet/ui-toolkit'

import styled from 'styled-components'
// #region styled component
const DeleteIcon = styled(Icon)`
  background: #b80d40;
  border-radius: 8px;
`

const FlexRow = styled.div`
  width: 100%;
  display: flex;
  flex-flow: row nowrap;
  font-family: ${props => props.theme.fontInterface};
  align-items: center;
`

const RowItemCounter = styled.div`
  display: flex;
  flex-flow: row nowrap;
  word-break: break-word;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  width: 2%;
  height: 36px;
  align-items: center;
  min-width: 50px;
`

const RowItemDelete = styled.div`
  display: flex;
  flex-flow: row nowrap;
  word-break: break-word;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  width: 3%;
`

const RowItem = styled.div`
  display: flex;
  flex-flow: row nowrap;
  flex-grow: 1;
  flex-basis: 0;
  padding: 0.5em;
  word-break: break-word;
  overflow: hidden;
  text-overflow: ellipsis;
  min-width: 0px;
  white-space: nowrap;
  height: 36px;
`

const UiTableField = styled(Field)`
  width: ${props => props.width};
  height: calc(${th('gridUnit')} * 4);
  input {
    margin: 5px;
  }
`

const TextField = styled(uiTextField)`
  margin-bottom: 0 !important;
  width: 100%;
`
// #endregion

const TextFieldComponent = ({ field, form, ...props }) => (
  <TextField {...field} {...props} />
)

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
          <RowItemCounter style={{ ...style }} ref={elementRef}>
            <Icon size="2" color="#686868">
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
              trash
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
