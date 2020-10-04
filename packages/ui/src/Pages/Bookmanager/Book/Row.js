/* eslint-disable sort-keys */
/* eslint-disable no-unused-vars */
/* eslint-disable no-debugger */
/* eslint-disable prettier/prettier */
/* eslint-disable spaced-comment */
/* eslint-disable no-param-reassign */
/* eslint-disable react/no-find-dom-node */
/* eslint-disable react/prop-types */
import React, { useImperativeHandle, useRef } from 'react'
import styled from 'styled-components'
import moment from 'moment'
import { Checkbox, Icon } from '@pubsweet/ui'
// import { findDOMNode } from 'react-dom'
import { cloneDeep } from 'lodash'
import { DragSource, DropTarget } from 'react-dnd'
// import flow from 'lodash/flow'
import { th } from '@pubsweet/ui-toolkit'
import { Status, Notification } from '../../../components'

//#region  Styles
const BookComponentStyled = styled.div`
  background-color: ${props => (props.checked ? th('colorGreyLight') : 'none')};
  display: flex;
  min-height: 50px;
  border-bottom: 1px solid ${th('colorGreyLight')};
  opacity: ${props => props.opacity};
  flex-direction: column;
  justify-content: space-between;
  margin-left: ${props => (props.marginChildren ? props.marginChildren : '0')};

  :hover {
    cursor: pointer;
  }
`
const Row = styled.div`
  display: flex;
  text-align: left;
  margin-left: ${props => (props.secondData ? '80px' : '0')};
  margin-bottom: ${props => (props.secondData ? '8px' : '0')};
`
const Flex = styled.div`
  display: flex;
`

const Column = styled.div`
  flex-grow: ${props => props.flexgrow};
  flex-basis: 0;
  margin: 0px;
  align-self: center;
  display: flex;
  justify-content: flex-start;
`

const CenterSpan = styled.span`
  margin: 0 8px;
`
const Version = styled.span`
  margin-right: ${th('gridUnit')};
  padding: calc(${th('gridUnit')} / 2);
  background: ${th('colorGreyLight')};
  border-radius: ${th('borderRadius')};
  font-size: ${th('fontSizeBaseSmall')};
`
const Label = styled.span`
  font-size: ${th('fontSizeBaseSmall')};
  span {
    font-weight: 600;
  }
`

const ColumnTitle = styled.div`
  flex: 1 1;
  display: flex;
  justify-content: center;
  flex-direction: column;
  text-align: left;
  padding: 0 0.5em;
  margin: 0px;
  font-weight: ${props => (props.type === 'part' ? 700 : 400)};
`
//#endregion

const RowElement = React.forwardRef(
  (
    {
      row,
      selectedRows = [],
      check,
      unCheck,
      onRowClick,
      marginChildren,
      children,
      collapsed,
      setCollapsed,
      props,
      isDragging,
      isOver,
      connectDropTarget,
      connectDragSource,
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
      <div
        data-type={row.componentType}
        ref={elementRef}
        style={{
          opacity: isDragging ? 0.9 : 1,
          background: isDragging ? '#eee' : '',
        }}
      >
        <BookComponentStyled
          checked={
            selectedRows.length && selectedRows.find(x => x.id === row.id)
          }
          marginChildren={marginChildren}
        >
          <Row
            style={{
              background:
                isOver && row.componentType === 'part' ? '#eee' : 'none',
            }}
          >
            <Flex>
              {row.componentType === 'part' && (
                <Icon color={th('colorText')} onClick={() => setCollapsed()}>
                  {collapsed ? 'chevron-right' : 'chevron-down'}
                </Icon>
              )}
              <Icon color={th('colorText')}> move</Icon>
              <CenterSpan>
                {row.componentType !== 'part' && (
                  <Checkbox
                    checked={
                      selectedRows.length &&
                      selectedRows.find(x => x.id === row.id)
                    }
                    name="checkbox"
                    onChange={event => {
                      if (event.target.checked) {
                        check(row)
                      } else {
                        unCheck(row)
                      }
                    }}
                  />
                )}
              </CenterSpan>
            </Flex>
            <ColumnTitle
              data-test-id="chapter-title"
              onClick={() => onRowClick(row)}
              type={row.componentType}
            >
              {(row.title || '').replace(/<[^>]+>/g, '')}
            </ColumnTitle>
          </Row>
          {row.componentType !== 'part' && (
            <Row secondData>
              <Column flexgrow={0}>
                <Version>
                  V{row.versionName}.{row.fileVersions.length}
                </Version>{' '}
              </Column>
              <Column flexgrow={1}>
                <Status status={row.status} />{' '}
              </Column>
              <Column flexgrow={1}>
                <Label>
                  <span> Last Updated: </span>
                  {moment
                    .utc(row.updated)
                    .utcOffset(moment().utcOffset())
                    .format('L LT')}
                </Label>
              </Column>{' '}
              <Column flexgrow={1} onClick={() => onRowClick(row)}>
                <CenterSpan>
                  <Label>
                    <span>Last Published:</span>
                    {row.publishedDate
                      ? moment
                          .utc(row.publishedDate)
                          .utcOffset(moment().utcOffset())
                          .format('L LT')
                      : '-'}
                  </Label>
                </CenterSpan>
              </Column>
              <Column flexgrow={2}>
                <Label>
                  <span> File Name: </span>
                  {row.metadata?.filename}
                </Label>
              </Column>
            </Row>
          )}
        </BookComponentStyled>
        {!collapsed ? children : null}
      </div>
    )
  },
)
const cardSource = {
  beginDrag(props, monitor, component) {
    return {
      index: props.index,
      listId: props.listId,
      row: cloneDeep(props.row),
      sorceParentType: component.getNode().parentNode?.dataset?.type,
      sourceType: component.getNode().dataset?.type,
    }
  },
  canDrag(props, monitor) {
    return props.canDrag
  },
}

const cardTarget = {
  drop(props, monitor, component) {
    const targetRow = props?.row
    console.log(
      'drop row',
      targetRow.parentid || targetRow.partId,
      targetRow,
      monitor.getItem(),
    )
    const sourceObj = monitor.getItem()
    const moveCordinates = monitor.getDifferenceFromInitialOffset()
    if (sourceObj.parentid && moveCordinates.y === 0 && moveCordinates.x <= 0) {
      // props.props.pushOneLevelUp(sourceObj)
      return
    }
    if (targetRow.componentType === 'part') {
      console.log('drop into a part')
      monitor.getItem().row.partId = targetRow.id
      props.props.updateOrder(monitor.getItem())
      return
    }
    // eslint-disable-next-line no-unused-expressions
    targetRow.parentid || targetRow.partId
      ? props.props.reorderPartComponent(monitor.getItem(), targetRow, 0)
      : props.props.updateOrder(monitor.getItem())
  },
  hover(props, monitor, component) {
    try {
      // debugger
      const dragIndex = monitor.getItem().index
      const hoverIndex = props.index
      const sourceListId = monitor.getItem().listId
      const sourceObj = monitor.getItem().row
      // Determine rectangle on screen
      const hoverBoundingRect = component.getNode().getBoundingClientRect()

      // item we are draging type and its parent
      const { sorceParentType, sourceType } = monitor.getItem()

      const targetType = component.getNode().dataset?.type
      const targetParentType = component.getNode().parentNode?.dataset?.type

      const moveCordinates = monitor.getDifferenceFromInitialOffset()
      // debugger
      if (
        sourceObj.parentid &&
        moveCordinates.y === 0 &&
        moveCordinates.x <= 0
      ) {
        props.props.pushOneLevelUp(sourceObj)
        return
      }

      // Don't replace items with themselves
      if (dragIndex === hoverIndex && sourceListId === props.listId) {
        return
      }

      // Get vertical middle
      const hoverMiddleY1 =
        (hoverBoundingRect.bottom - hoverBoundingRect.top) / 2 - 10
      const hoverMiddleY2 =
        (hoverBoundingRect.bottom - hoverBoundingRect.top) / 2 + 10

      // Determine mouse position
      const clientOffset = monitor.getClientOffset()
      // Get pixels to the top
      const hoverClientY = clientOffset.y - hoverBoundingRect.top

      // CHANGE SECTION
      if (sourceListId !== props.listId) {
        console.log('change division')
        let updateIndex =
          hoverClientY > hoverMiddleY1
            ? monitor.getItem().index + 1
            : monitor.getItem().index - 1
        updateIndex = updateIndex < 0 ? 0 : updateIndex
        monitor.getItem().index = updateIndex

        props.props.changeSection(monitor.getItem(), updateIndex, props.listId)
      }

      //not allow to nest 3 levels of part
      if (
        sourceType === 'part' &&
        (targetType === 'part' || targetType === 'apendix') &&
        targetParentType === 'part'
      ) {
        Notification({
          type: 'danger',
          title: '',
          message: 'can`t nest more than 2 levels of parts',
        })
      }
      const targetRow = props?.row
      const source = monitor.getItem().row
      console.log(sourceType, targetType, targetParentType)

      // Time to actually perform the action
      if (props.listId === sourceListId) {
        if (
          (targetType === 'part' || targetType === 'apendix') &&
          targetParentType !== 'part'
        ) {
          monitor.getItem().index = 0
          if (sorceParentType !== 'part') {
            props.props.setCardChild(monitor.getItem(), targetRow, 0)
          }
        }

        // Only perform the move when the mouse has crossed half of the items height
        // When dragging downwards, only move when the cursor is below 50%
        // When dragging upwards, only move when the cursor is above 50%

        // Dragging downwards
        if (dragIndex < hoverIndex && hoverClientY < hoverMiddleY1) {
          return
        }

        // Dragging upwards
        if (dragIndex > hoverIndex && hoverClientY > hoverMiddleY2) {
          return
        }

        props.props.moveCard(dragIndex, hoverIndex)
        // debugger
      }
      // Note: we're mutating the monitor item here!
      // Generally it's better to avoid mutations,
      // but it's good here for the sake of performance
      // to avoid expensive index searches.
      monitor.getItem().index = hoverIndex
    } catch (e) {
      console.log(e)
      Notification({
        type: 'danger',
        title: 'An error happened',
        message: `cant drop  Row`,
      })
    }
  },
}

export default DropTarget('BOOK_COMPONENT', cardTarget, (connect, monitor) => ({
  connectDropTarget: connect.dropTarget(),
  isOver: monitor.isOver(),
}))(
  DragSource('BOOK_COMPONENT', cardSource, (connect, monitor) => ({
    connectDragSource: connect.dragSource(),
    isDragging: monitor.isDragging(),
    borderTop: monitor.borderTop,
    borderBottom: monitor.borderBottom,
  }))(RowElement),
)
