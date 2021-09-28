/* eslint-disable prefer-destructuring */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable no-param-reassign */
/* eslint-disable react/prop-types */
import React, { forwardRef, useImperativeHandle, useRef } from 'react'
import styled from 'styled-components'
import moment from 'moment'
import { cloneDeep } from 'lodash'
import { DragSource, DropTarget } from 'react-dnd'
import { th } from '@pubsweet/ui-toolkit'
import * as icons from 'react-feather'
import { Status, Checkbox } from '../../components'
import { Icon } from '../../components/common'

// #region  Styles
const Wrapper = styled.div`
  opacity: ${props => (props.hide ? 0 : 1)};
`

const BookComponentStyled = styled.div`
  background-color: ${props =>
    props.checked ? th('colorTextPlaceholder') : 'none'};
  border-bottom: 1px solid ${th('colorTextPlaceholder')};
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  opacity: ${props => props.opacity};
  padding: 8px;
  padding-left: ${props => (props.marginChildren ? props.marginChildren : '0')};

  :hover {
    cursor: pointer;
  }
`

const Row = styled.div`
  display: flex;
  justify-content: space-between;
  margin-left: 8px;
  text-align: left;
`

const Flex = styled.div`
  align-items: center;
  display: flex;
`

const Column = styled.div`
  align-items: center;
  display: flex;
`

const LeftAlign = styled.div`
  display: flex;
  flex-grow: 1;
`

const RightAlign = styled.div`
  display: flex;
  flex: 1 1 auto;
  justify-content: space-evenly;
`

const CenterSpan = styled.span`
  align-items: center;
  display: flex;
  margin: 0 8px;
`

const EmptySpace = styled.div`
  width: 32px;
`

const Label = styled.span`
  align-items: center;
  background: ${props =>
    props.reverseColor ? th('colorText') : th('colorBackground')};
  border-radius: 16px;
  color: ${props =>
    props.reverseColor ? th('colorTextReverse') : th('colorText')};
  display: flex;
  font-size: ${th('fontSizeBaseSmall')};
  height: min-content;
  justify-content: center;
  padding: 0 8px;

  span {
    font-weight: 600;
    padding: 0 4px;
  }
`

const ColumnTitle = styled.div`
  display: flex;
  flex: 1 1;
  flex-direction: column;
  font-weight: ${props => (props.type === 'customGroup' ? 700 : 400)};
  justify-content: center;
  margin: 0px;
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

// eslint-disable-next-line no-unused-vars
const publishedDate = row => {
  // eslint-disable-next-line no-shadow
  const date = moment
    .utc(row.publishedDate)
    .utcOffset(moment().utcOffset())
    .format('L LT')

  return row.publishedDate ? `${date} ` : '-'
}

const RowElement = React.forwardRef(
  (
    {
      divisionName,
      row,
      index,
      selectedRows = [],
      check,
      unCheck,
      onRowClick,
      marginChildren,
      children,
      collapsed,
      setCollapsed,
      disableCheck,
      isDragging,
      isOver,
      isOverCurrent,
      connectDragPreview,
      connectDragSource,
      connectDropTarget,
      canDrag,
      setPartIsOpen,
      setPartModalValues,
    },
    ref,
  ) => {
    const elementRef = useRef(null)
    const dragHandlerRef = useRef(null)

    let isChecked = !!(
      selectedRows.length && selectedRows.find(x => x.id === row.id)
    )
    connectDragSource(dragHandlerRef)
    connectDragPreview(elementRef)
    connectDropTarget(elementRef)

    useImperativeHandle(ref, () => ({
      getNode: () => elementRef.current,
    }))

    const showRowDetails = row.collectionType !== 'customGroup'

    const showTOCLabel = false

    return (
      <Wrapper
        data-type={row.collectionType}
        hide={isDragging}
        index={index}
        ref={elementRef}
      >
        <BookComponentStyled
          checked={isChecked}
          marginChildren={marginChildren}
        >
          <Row
            style={{
              background:
                isOver && row.collectionType === 'customGroup'
                  ? '#efeaea8a'
                  : 'none',
            }}
          >
            <Flex>
              {row.collectionType === 'customGroup' && (
                <Icon color="colorText" onClick={() => setCollapsed()}>
                  {collapsed ? 'chevron-right' : 'chevron-down'}
                </Icon>
              )}

              {canDrag && !showRowDetails && <MoveIcon ref={dragHandlerRef} />}

              <CenterSpan>
                {showRowDetails && (
                  <Checkbox
                    checked={isChecked}
                    disabled={disableCheck}
                    name="checkbox"
                    onClick={e => {
                      if (isChecked) {
                        unCheck(row)
                      } else {
                        check(row)
                      }

                      isChecked = !e.target.checked
                    }}
                  />
                )}
              </CenterSpan>
            </Flex>
            <ColumnTitle
              data-test-id="chapter-title"
              onClick={() => onRowClick(row)}
              type={row.collectionType}
            >
              {/* eslint-disable-next-line react/no-danger */}
              <div dangerouslySetInnerHTML={{ __html: row.title || '' }} />
            </ColumnTitle>

            {showTOCLabel && (
              <Label reverseColor title="Ordering value missing from metadata">
                TOC ?
              </Label>
            )}
            {showRowDetails && (
              <div onClick={() => onRowClick(row)}>
                <LeftAlign>
                  {row.collectionType === 'customGroup' && <EmptySpace />}
                </LeftAlign>
                <RightAlign>
                  <Column flexgrow={1}>
                    <Label>
                      <span>Last Updated:</span>
                      {moment(row.updated).fromNow()}
                    </Label>
                  </Column>
                  <Column flexgrow={1} onClick={() => onRowClick(row)}>
                    <CenterSpan>
                      <Label>
                        <span>Last Published:</span>
                        {publishedDate(row)}
                      </Label>
                    </CenterSpan>
                  </Column>
                  <Column flexgrow={1}>
                    <Status status={row.status} />
                  </Column>
                  <Column flexgrow={2} />
                </RightAlign>
              </div>
            )}
          </Row>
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
    if (!monitor.didDrop()) {
      const sourceObj = monitor.getItem()

      if (sourceObj.listId === component.props.divisionId) {
        // eslint-disable-next-line no-param-reassign
        monitor.getItem().index = monitor.index
        props.props.updateOrder(monitor.getItem())
      }
    }
  },
  async hover(props, monitor, component) {
    try {
      const item = monitor.getItem()
      const targetRow = props?.row
      const dragIndex = item.index
      const hoverIndex = props.index

      const { dragComponent } = props.props

      if (props.row.id !== monitor.getItem().row.id) {
        const sourceChanged = await dragComponent({
          operation: 'moveCard',
          monitor,
          targetRow,
          updateIndex: hoverIndex,
          dragIndex,
          moveIndex: hoverIndex,
        })

        item.row.partId = sourceChanged.row.parentid
        // Note: we're mutating the monitor item here!
        // Generally it's better to avoid mutations,
        // but it's good here for the sake of performance
        // to avoid expensive index searches.
        monitor.index = hoverIndex // sourceChanged.index
        monitor.getItem().index = sourceChanged.index
      }

      return
    } catch (e) {
      // eslint-disable-next-line no-console
      console.error(e)
    }
  },
}

export default DropTarget('COLLECTION', cardTarget, (connect, monitor) => ({
  connectDropTarget: connect.dropTarget(),
  isOver: monitor.isOver({ shallow: false }),
  isOverCurrent: monitor.isOver({ shallow: false }),
}))(
  DragSource('COLLECTION', cardSource, (connect, monitor) => ({
    connectDragPreview: connect.dragPreview(),
    connectDragSource: connect.dragSource(),
    isDragging: monitor.isDragging(),
    borderTop: monitor.borderTop,
    borderBottom: monitor.borderBottom,
  }))(RowElement),
)
