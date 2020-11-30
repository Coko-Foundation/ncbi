/* eslint-disable react/prop-types */
import React, { forwardRef, useImperativeHandle, useRef } from 'react'
import styled from 'styled-components'
import moment from 'moment'
import { Icon } from '@pubsweet/ui'
import { cloneDeep } from 'lodash'
import { DragSource, DropTarget } from 'react-dnd'
import { th } from '@pubsweet/ui-toolkit'
import * as icons from 'react-feather'

import { Status, Checkbox } from '../../../components'
import { BookPart } from './Modals'

// #region  Styles
const Wrapper = styled.div`
  opacity: ${props => (props.hide ? 0 : 1)};
`

const BookComponentStyled = styled.div`
  background-color: ${props => (props.checked ? th('colorGreyLight') : 'none')};
  border-bottom: 1px solid ${th('colorGreyLight')};
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  min-height: 50px;
  opacity: ${props => props.opacity};
  padding-left: ${props => (props.marginChildren ? props.marginChildren : '0')};

  :hover {
    cursor: pointer;
  }
`

const Row = styled.div`
  display: flex;
  margin-left: ${props => (props.secondData ? '80px' : '0')};
  text-align: left;
`

const Flex = styled.div`
  display: flex;
`

const Column = styled.div`
  align-self: center;
  display: flex;
  flex-basis: 0;
  flex-grow: ${props => props.flexgrow};
  justify-content: flex-start;
  margin: 0px;
`

const CenterSpan = styled.span`
  margin: 0 8px;
`

const Version = styled.span`
  background: ${th('colorGreyLight')};
  border-radius: ${th('borderRadius')};
  font-size: ${th('fontSizeBaseSmall')};
  margin-right: ${th('gridUnit')};
  padding: calc(${th('gridUnit')} / 2);
`

const Label = styled.span`
  font-size: ${th('fontSizeBaseSmall')};

  span {
    font-weight: 600;
  }
`

const ColumnTitle = styled.div`
  display: flex;
  flex: 1 1;
  flex-direction: column;
  font-weight: ${props => (props.type === 'part' ? 700 : 400)};
  justify-content: center;
  margin: 0px;
  padding: 0 0.5em;
  text-align: left;
`

const MoveIconContainer = styled.span`
  cursor: grab;
  display: inline-flex;
  padding: calc(${th('gridUnit')} / 2);

  svg {
    height: calc(${props => props.size} * ${th('gridUnit')});
    stroke: ${props => props.color || props.theme.colorText};
    width: calc(${props => props.size} * ${th('gridUnit')});
  }
`

// #endregion

const MoveIcon = forwardRef(
  ({ children, color, size = 3, theme, ...props }, ref) => {
    const icon = icons.Move

    return (
      <MoveIconContainer
        color={th('colorText')}
        ref={ref}
        role="img"
        size={size}
      >
        {icon ? icon({}) : ''}
      </MoveIconContainer>
    )
  },
)

const publishedDate = row => {
  const latestBookComponent =
    row.publishedVersions[
      row.publishedVersions.findIndex(r => r.versionName === row.versionName) -
        1
    ] || {}

  let latestPublishedDate = '-'
  if (latestBookComponent.publishedDate) {
    latestPublishedDate = `${moment
      .utc(latestBookComponent.publishedDate)
      .utcOffset(moment().utcOffset())
      .format('L LT')} (V${latestBookComponent.versionName}.${
      latestBookComponent.fileVersions.length
    })`
  }

  return row.publishedDate
    ? moment
        .utc(row.publishedDate)
        .utcOffset(moment().utcOffset())
        .format('L LT')
    : latestPublishedDate
}

const RowElement = React.forwardRef(
  (
    {
      row,
      index,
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
      disableCheck,
      isDragging,
      isOver,
      isOverCurrent,
      connectDragPreview,
      connectDragSource,
      connectDropTarget,
      canDrag,
    },
    ref,
  ) => {
    const elementRef = useRef(null)
    const dragHandlerRef = useRef(null)

    connectDragSource(dragHandlerRef)
    connectDragPreview(elementRef)
    connectDropTarget(elementRef)
    useImperativeHandle(ref, () => ({
      getNode: () => elementRef.current,
    }))
    let reviewData = {}
    if (row.status === 'in-review') {
      if (row.reviewsResponse) {
        const approved = row.reviewsResponse.filter(
          item => item.decision === 'approve',
        ).length
        const revise = row.reviewsResponse.filter(
          item => item.decision === 'requestChanges',
        ).length
        reviewData = { approved, revise }
      }
    }
    return (
      <Wrapper
        data-type={row.componentType}
        hide={isDragging}
        index={index}
        ref={elementRef}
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

              {canDrag && <MoveIcon ref={dragHandlerRef} />}

              <CenterSpan>
                {row.componentType !== 'part' && (
                  <Checkbox
                    checked={
                      selectedRows.length &&
                      selectedRows.find(x => x.id === row.id)
                    }
                    disabled={disableCheck}
                    name="checkbox"
                    onChange={isChecked => {
                      if (isChecked) {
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
                <>
                  <BookPart book={book} values={row} />
                  <strong style={{ color: 'blue' }}>{index}</strong>
                </>
              ) : (
                // eslint-disable-next-line react/no-danger
                <div dangerouslySetInnerHTML={{ __html: row.title || '' }} />
              )}
            </ColumnTitle>
          </Row>
          {row.componentType !== 'part' && (
            <Row onClick={() => onRowClick(row)} secondData>
              <Column flexgrow={0}>
                <strong style={{ color: 'green' }}>
                  {row.id.substring(0, 4)}
                </strong>{' '}
                <strong style={{ color: 'blue' }}>{index}</strong>{' '}
                <Version>
                  V{row.versionName}.{row.fileVersions.length}
                </Version>{' '}
              </Column>
              {row.status === 'in-review' &&
              row.fileVersions?.length &&
              row.fileVersions[0].status !== row.status ? (
                <Column flexgrow={0}>
                  <Status
                    status={
                      row.fileVersions[0].status === 'error'
                        ? 'errors'
                        : row.fileVersions[0].status
                    }
                  />{' '}
                </Column>
              ) : null}
              <Column flexgrow={1}>
                <Status
                  approved={reviewData?.approved}
                  revise={reviewData?.revise}
                  status={row.status === 'error' ? 'errors' : row.status}
                />{' '}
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
                    {publishedDate(row)}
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
      </Wrapper>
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
    console.log(props.row.id !== monitor.getItem().row.id)
    // if (props.row.id !== monitor.getItem().row.id) {
    monitor.getItem().index = props.index
    console.log(
      '--drop',
      props.row.id.substring(0, 4),
      monitor.getItem().row.id.substring(0, 4),
    )
    console.log('-- drop index', monitor.getItem().index)
    props.props.updateOrder(monitor.getItem())
    // }
  },
  async hover(props, monitor, component) {
    try {
      const item = monitor.getItem()
      const targetRow = props?.row
      const source = item.row
      const dragIndex = item.index
      const hoverIndex = props.index
      if (props.row.id === monitor.getItem().row.id) {
        return
      }
      // if (props.index === item.index) return

      console.log('before hover', hoverIndex, item.index)
      // item type we are draging  and its parent type
      const { sorceParentType, sourceType } = item
      const [targetType, targetParentType, moveCordinates] = [
        component.getNode().dataset?.type,
        component.getNode().parentNode?.dataset?.type,
        monitor.getDifferenceFromInitialOffset(),
      ]
      let CASE = ''
      let updateIndex
      if (
        sourceType === 'part' &&
        sorceParentType === 'part' &&
        targetType === 'part'
      ) {
        CASE = 'moveCard'
      }

      // 1.  when drop target and source are both PARTS
      if (sourceType === 'part' && targetType === 'part') {
        console.log('part and part', moveCordinates)

        // if the part being draged contains other parts inside
        if (
          source.children.filter(x => x.componentType === 'part').length > 0
        ) {
          return false
        }

        if (
          targetRow.parentid === source.parentid &&
          (moveCordinates.x > -40 || moveCordinates.x < 40) &&
          moveCordinates.y !== 0
        ) {
          //   both have same parent id &&   x in [-40, 40]  , y != 0 => reorder
          CASE = 'moveCard'
        }

        if (
          moveCordinates.x < -20 &&
          (moveCordinates.y < -20 || moveCordinates.y > 20)
        ) {
          //  x  out of [-40 , 40] , y [-20, 20] => push one level up
          CASE = 'pushOneLevelUp'
        }

        if (moveCordinates.x > 40 && moveCordinates.y !== 0) {
          //   x > 40  , y != 0 => put element as child (if not possible, reorder)
          if (targetParentType === 'part') {
            CASE = 'nest3Levels'
            return false
          }
          CASE = 'setCardChild'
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

      // 3 source hapter or apendix , target chapter or apendix => reorder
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

      if (!CASE) {
        if (targetRow.parentid !== monitor.getItem().parentid) {
          // eslint-disable-next-line no-param-reassign
          monitor.getItem().parentid = targetRow.parentid
        }
        CASE = 'moveCard'
      }

      const { dragComponent } = props.props
      console.log('CASE', CASE)

      if (props.row.id !== monitor.getItem().row.id) {
        const sourceChanged = await dragComponent({
          operation: CASE,
          monitor,
          targetRow,
          updateIndex,
          dragIndex,
          moveIndex: hoverIndex,
        })
        item.row.partId = sourceChanged.row.parentid
        // Note: we're mutating the monitor item here!
        // Generally it's better to avoid mutations,
        // but it's good here for the sake of performance
        // to avoid expensive index searches.
        console.log('hover index---', updateIndex, sourceChanged.index)
        // item.index = sourceChanged.index
      }
      return false
    } catch (e) {
      // eslint-disable-next-line no-console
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
    connectDragPreview: connect.dragPreview(),
    connectDragSource: connect.dragSource(),
    isDragging: monitor.isDragging(),
    borderTop: monitor.borderTop,
    borderBottom: monitor.borderBottom,
  }))(RowElement),
)
