/* eslint-disable react/prop-types */
/* eslint-disable no-param-reassign */
/* eslint-disable consistent-return */
import React, { useImperativeHandle, useRef } from 'react'
import { DragSource, DropTarget } from 'react-dnd'
import { Field } from 'formik'
import { grid, th } from '@pubsweet/ui-toolkit'
import styled from 'styled-components'

import { Button as UIButton, Icon } from '../../../../components/common'
import { TextFieldComponent } from '../../../../components/FormElements/FormikElements'

const Wrapper = styled.div`
  margin-bottom: ${grid(1)};
`

const FlexRow = styled.div`
  align-items: left;
  display: flex;
  flex-flow: row nowrap;
  font-family: ${props => props.theme.fontInterface};
  width: 100%;
`

const RowItemCounter = styled.div`
  align-items: center;
  cursor: move;
  display: flex;
  flex-flow: row nowrap;
  height: 36px;
  min-width: 50px;
  overflow: hidden;
  padding-top: 0px;
  text-overflow: ellipsis;
  white-space: nowrap;
  width: 2%;
  word-break: break-word;
`

const Button = styled(UIButton)`
  margin: 0;
  padding: 1px 12px;
`

const RowItem = styled.div`
  display: flex;
  height: 36px;
  margin-right: ${grid(1)};
  min-width: 176px;
  white-space: nowrap;
  width: ${props => (props.singleColumn ? '40%' : ' 176px')};
  word-break: break-word;
`

const UiTableField = styled(Field)`
  display: flex;
  flex-flow: row wrap;
  height: calc(${th('gridUnit')} * 4);
  width: ${props => props.width};
`

const Row = React.forwardRef((props, ref) => {
  const {
    arrayHelpers,
    columns,
    connectDragSource,
    connectDropTarget,
    disabled,
    index,
    name,
  } = props

  const elementRef = useRef(null)
  connectDragSource(elementRef)
  connectDropTarget(elementRef)

  useImperativeHandle(ref, () => ({
    getNode: () => elementRef.current,
  }))

  const deleteRow = () => arrayHelpers.remove(index)

  return (
    <Wrapper>
      <FlexRow>
        <RowItemCounter ref={elementRef}>
          <Icon color="#686868" size={2}>
            move
          </Icon>

          {index + 1}
        </RowItemCounter>

        <UiTableField name={`${name}[${index}].id`} type="hidden" />

        {columns.map(col => {
          return (
            <RowItem key={`col-${col.key}`} singleColumn={columns.length === 1}>
              <UiTableField
                component={TextFieldComponent}
                disabled={disabled}
                name={`${name}[${index}].${col.key}`}
                placeholder={col.placeholder || ''}
              />
            </RowItem>
          )
        })}

        <Button
          disabled={disabled}
          icon="trash-2"
          onClick={deleteRow}
          status="danger"
        >
          Delete
        </Button>
      </FlexRow>
    </Wrapper>
  )
})

export default DropTarget(
  'Row',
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
    'Row',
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
  )(Row),
)
