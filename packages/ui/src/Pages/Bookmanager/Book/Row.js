/* eslint-disable sort-keys */
/* eslint-disable no-debugger */
/* eslint-disable prettier/prettier */
/* eslint-disable react/prop-types */
/* eslint-disable no-param-reassign */
import React, { useImperativeHandle, useRef } from 'react'
import styled from 'styled-components'
import moment from 'moment'
import { Checkbox, Icon } from '@pubsweet/ui'
import { cloneDeep } from 'lodash'
import { DragSource, DropTarget } from 'react-dnd'
import { th } from '@pubsweet/ui-toolkit'
import { Status } from '../../../components'
import { BookPart } from '../Book/Modals'

// #region  Styles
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
// #endregion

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
      canDrag,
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
                isOver && row.componentType === 'part' ? '#efeaea8a' : 'none',
            }}
          >
            <Flex>
              {row.componentType === 'part' && (
                <Icon color={th('colorText')} onClick={() => setCollapsed()}>
                  {collapsed ? 'chevron-right' : 'chevron-down'}
                </Icon>
              )}
              {canDrag ? <Icon color={th('colorText')}> move</Icon> : null}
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

const cardTarget = {
  drop(props, monitor, component) {
    props.props.updateOrder(monitor.getItem())
  },
  hover(props, monitor, component) {
    try {
      const targetRow = props?.row
      const source = monitor.getItem().row
      const dragIndex = monitor.getItem().index
      const hoverIndex = props.index

      // Determine rectangle on screen
      // const hoverBoundingRect = component.getNode().getBoundingClientRect()

      // item we are draging type and its parent
      const { sorceParentType, sourceType } = monitor.getItem()
      const [targetType, targetParentType, moveCordinates] = [
        component.getNode().dataset?.type,
        component.getNode().parentNode?.dataset?.type,
        monitor.getDifferenceFromInitialOffset(),
      ]

      // Get vertical middle
      // const [hoverMiddleY1, hoverMiddleY2] = [
      //   (hoverBoundingRect.bottom - hoverBoundingRect.top) / 2 - 25,
      //   (hoverBoundingRect.bottom - hoverBoundingRect.top) / 2 + 25,
      // ]

      // Determine mouse position
      // const clientOffset = monitor.getClientOffset()
      // Get pixels to the top
      // const hoverClientY = clientOffset.y - hoverBoundingRect.top
      // Dragging downwards
      // if (dragIndex < hoverIndex && hoverClientY < hoverMiddleY1) return
      // Dragging upwards
      // if (dragIndex > hoverIndex && hoverClientY > hoverMiddleY2) return
      if (
        sourceType === 'part' &&
        sorceParentType === 'part' &&
        targetType === 'part'
      ) {
        return
      }

      let CASE = ''
      const updateIndex = 0
      // 1.  when drop target and source are both PARTS
      if (sourceType === 'part' && targetType === 'part') {
        if (source.children.filter(x => x.componentType === 'part').length) {
          return
        }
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
            CASE = 'nest3Levels'
            return
          }
          CASE = 'setCardChild'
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
        if (
          (moveCordinates.x === moveCordinates.y && moveCordinates.x === 0) ||
          (moveCordinates.x < -5 &&
            (moveCordinates.y > -30 || moveCordinates.y < 30))
        ) {
          //  x  out of [-40 , 40] , y [-20, 20] => push one level up
          CASE = 'pushOneLevelUp'
        } else {
          CASE = 'setCardChild'
        }
      }

      // 3 source hapter or apendix , target hapter or apendix => reorder
      if (sourceType !== 'part' && targetType !== 'part') {
        if (
          (moveCordinates.x === moveCordinates.y && moveCordinates.x === 0) ||
          (moveCordinates.x < -5 &&
            (moveCordinates.y > -30 || moveCordinates.y < 30))
        ) {
          return
        }

        CASE = 'moveCard'
      }
      const { dragComponent } = props.props
      console.log('----', CASE)
      const sourceChanged = dragComponent({
        operation: CASE,
        monitor,
        targetRow,
        updateIndex,
        dragIndex,
        moveIndex: hoverIndex,
      })
      console.log('returned', CASE, sourceChanged)
      monitor.getItem().row.partId = sourceChanged.row.parentid
      monitor.getItem().index = sourceChanged.row.index || 0
      // Note: we're mutating the monitor item here!
      // Generally it's better to avoid mutations,
      // but it's good here for the sake of performance
      // to avoid expensive index searches.
      // monitor.getItem().index = hoverIndex
      // if (dragIndex === hoverIndex && sourceListId === props.listId) return
      return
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
