/* eslint-disable no-unreachable */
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
import { BookPart } from '../Book/Modals'
// import { move } from 'formik'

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
      book,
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
    const opacity = isDragging ? 0 : 1
    useImperativeHandle(ref, () => ({
      getNode: () => elementRef.current,
    }))
    return (
      <div
        data-type={row.componentType}
        ref={elementRef}
        style={{
          opacity,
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
              {row.componentType === 'part' ? (
                <BookPart book={book} values={row} />
              ) : (
                (row.title || '').replace(/<[^>]+>/g, '')
              )}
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
const operationHover = (
  CASE,
  monitor,
  targetRow,
  updateIndex,
  dragIndex,
  hoverIndex,
  props,
) => {
  const {
    moveCard,
    reorderPartComponent,
    setCardChild,
    pushOneLevelUp,
    changeSection,
    reorderParts,
  } = props.props
  const source = monitor.getItem()
  console.log('CASE', CASE)
  switch (CASE) {
    case 'moveCard':
      moveCard(dragIndex, hoverIndex)
      break
    case 'reorderPartComponent':
      reorderPartComponent(source, targetRow)
      break
    case 'reorderParts':
      reorderParts(source, targetRow)
      break
    case 'setCardChild':
      source.row.parentid = targetRow.id
      source.row.partId = targetRow.id
      monitor.getItem().index = targetRow.children?.length || 0
      setCardChild(source, targetRow, targetRow.children?.length || 0)
      break
    case 'pushOneLevelUp':
      pushOneLevelUp(source.row)
      break
    case 'changeSection': // maybe we let this to be handled in the divisionContainer
      changeSection(source, updateIndex, props.listId)
      break
    case 'nest3Levels':
      Notification({
        type: 'danger',
        title: '',
        message: 'can`t nest more than 2 levels of parts',
      })
      break
    default:
    // code block
  }
}
const cardTarget = {
  drop(props, monitor, component) {
    console.log('drop row')
    // props.props.updateOrder(monitor.getItem())
  },
  hover(props, monitor, component) {
    try {
      const targetRow = props?.row
      const source = monitor.getItem().row
      const dragIndex = monitor.getItem().index
      const hoverIndex = props.index
      const sourceListId = monitor.getItem().listId
      const sourceObj = source

      // Determine rectangle on screen
      const hoverBoundingRect = component.getNode().getBoundingClientRect()

      // item we are draging type and its parent
      const { sorceParentType, sourceType } = monitor.getItem()
      const [targetType, targetParentType, moveCordinates] = [
        component.getNode().dataset?.type,
        component.getNode().parentNode?.dataset?.type,
        monitor.getDifferenceFromInitialOffset(),
      ]

      console.log('types', sourceType, targetType)
      // Get vertical middle
      const [hoverMiddleY1, hoverMiddleY2] = [
        (hoverBoundingRect.bottom - hoverBoundingRect.top) / 2 - 25,
        (hoverBoundingRect.bottom - hoverBoundingRect.top) / 2 + 25,
      ]

      // Determine mouse position
      const clientOffset = monitor.getClientOffset()
      // Get pixels to the top
      const hoverClientY = clientOffset.y - hoverBoundingRect.top
      // Dragging downwards
      // if (dragIndex < hoverIndex && hoverClientY < hoverMiddleY1) return
      // Dragging upwards
      // if (dragIndex > hoverIndex && hoverClientY > hoverMiddleY2) return
      let CASE = 'moveCard'

      let updateIndex = 0
      //1.  when drop target and source are both PARTS
      if (sourceType === 'part' && targetType === 'part') {
        if (
          targetRow.parentid === source.parentid &&
          (moveCordinates.x > -40 || moveCordinates.x < 40) &&
          moveCordinates.y !== 0
        ) {
          //   both have same parent id &&   x in [-40, 40]  , y != 0 => reorder
          CASE = 'moveCard'
        }

        if (moveCordinates.x > 40 && moveCordinates.y !== 0) {
          //   x > 40  , y != 0 => put element as child (if not possible, reorder)
          if (targetParentType === 'part') {
            CASE = 'nest3Levels' //  maybe notificcation here
          } else {
            CASE = 'setCardChild'
          }
        }

        if (
          moveCordinates.x < -40 &&
          (moveCordinates.y < -40 || moveCordinates.y > 40)
        ) {
          //  x  out of [-40 , 40] , y [-20, 20] => push one level up
          CASE = 'pushOneLevelUp'
        }
      }

      // 2 source chapter or apendix , target Part => put element as child
      if (sourceType !== 'part' && targetType === 'part') {
        console.log('target ----', targetRow)
        if (
          (moveCordinates.x === moveCordinates.y && moveCordinates.x === 0) ||
          (moveCordinates.x < -30 &&
            (moveCordinates.y < -30 || moveCordinates.y > 30))
        ) {
          //  x  out of [-40 , 40] , y [-20, 20] => push one level up
          CASE = 'pushOneLevelUp'
        } else {
          CASE = 'setCardChild'
        }
      }

      // 3 source hapter or apendix , target hapter or apendix => reorder
      if (sourceType !== 'part' && targetType !== 'part') {
        CASE = 'moveCard'
      }
      const { dragComponent } = props.props
      console.log('CASE', CASE)
      dragComponent({
        operation: CASE,
        monitor,
        targetRow,
        updateIndex,
        dragIndex,
        moveIndex: hoverIndex,
      })
      return
      // const test = getCase()
      // CHANGE SECTION
      if (sourceListId !== props.listId) {
        updateIndex =
          hoverClientY > hoverMiddleY1
            ? monitor.getItem().index + 1
            : monitor.getItem().index - 1
        updateIndex = updateIndex < 0 ? 0 : updateIndex
        monitor.getItem().index = updateIndex
        CASE = 'changeSection'
        operationHover(
          CASE,
          monitor,
          targetRow,
          updateIndex,
          dragIndex,
          hoverIndex,
          props,
        )
      }
      // draging part inside 2nd level part
      if (
        (sourceType === 'part' || sourceType === 'apendix') &&
        (targetType === 'part' || targetType === 'apendix') &&
        targetParentType === 'part'
      ) {
        CASE = 'nest3Levels' //  maybe notificcation here
        operationHover(
          CASE,
          monitor,
          targetRow,
          updateIndex,
          dragIndex,
          hoverIndex,
          props,
        )
      }
      // if drag items left, put one level up
      if (
        sourceObj.parentid &&
        moveCordinates.y === 0 &&
        moveCordinates.x < 0
      ) {
        CASE = 'pushOneLevelUp'
        operationHover(
          CASE,
          monitor,
          targetRow,
          updateIndex,
          dragIndex,
          hoverIndex,
          props,
        )
      } else if (
        // Drag into parts 1st and 2ndLevel
        (targetType === 'part' && targetParentType !== 'part') ||
        (targetType === 'part' &&
          targetParentType === 'part' &&
          sourceType !== 'part')
      ) {
        monitor.getItem().index = targetRow.bookComponents?.length || 0
        CASE = 'setCardChild'
        operationHover(
          CASE,
          monitor,
          targetRow,
          updateIndex,
          dragIndex,
          hoverIndex,
          props,
        )
      }
      if (sourceType !== 'part' && targetType !== 'part') {
        // reordering  chapters inside a part
        CASE = 'reorderPartComponent'
        operationHover(
          CASE,
          monitor,
          targetRow,
          updateIndex,
          dragIndex,
          hoverIndex,
          props,
        )
      }

      // Only perform the move when the mouse has crossed half of the items height
      // When dragging downwards, only move when the cursor is below 50%
      // When dragging upwards, only move when the cursor is above 50%
      if (dragIndex === hoverIndex && sourceListId === props.listId) return
      // Time to actually perform the action
      console.log(CASE)
      operationHover(
        CASE,
        monitor,
        targetRow,
        updateIndex,
        dragIndex,
        hoverIndex,
        props,
      )

      // Note: we're mutating the monitor item here!
      // Generally it's better to avoid mutations,
      // but it's good here for the sake of performance
      // to avoid expensive index searches.
      // monitor.getItem().index = hoverIndex
    } catch (e) {
      console.error(e)
    }
  },
}

export default DropTarget('BOOK_COMPONENT', cardTarget, (connect, monitor) => ({
  connectDropTarget: connect.dropTarget(),
  isOver: monitor.isOver(),
  isOverCurrent: monitor.isOver({ shallow: true }),
}))(
  DragSource('BOOK_COMPONENT', cardSource, (connect, monitor) => ({
    connectDragSource: connect.dragSource(),
    isDragging: monitor.isDragging(),
    borderTop: monitor.borderTop,
    borderBottom: monitor.borderBottom,
  }))(RowElement),
)
