/* eslint-disable no-param-reassign */
/* eslint-disable react/no-find-dom-node */
/* eslint-disable react/prop-types */
import React, { Component } from 'react'
import { findDOMNode } from 'react-dom'
import styled from 'styled-components'
import moment from 'moment'
import { Checkbox, Icon } from '@pubsweet/ui'
import { th } from '@pubsweet/ui-toolkit'
import { DragSource, DropTarget } from 'react-dnd'
import { cloneDeep } from 'lodash'
import flow from 'lodash/flow'
import ConstantsContext from '../../../../../client/app/constantsContext'
import { Status } from '../../../components'

const BookComponentStyled = styled.div`
  background-color: ${props =>
    props.checked ? th('colorGreyLight') : 'white'};
  display: flex;
  min-height: 50px;
  border-bottom: 1px solid ${th('colorGreyLight')};
  opacity: ${props => props.opacity};
  flex-direction: column;
  justify-content: space-between;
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
`

class BookComponentRow extends Component {
  // eslint-disable-next-line no-useless-constructor
  constructor(props) {
    super(props)
  }
  static contextType = ConstantsContext

  check = selectedItem => {
    this.props.setSelectedRows([...this.props.selectedRows, selectedItem])
  }
  unCheck = selectedItem => {
    const selectedRows = [...this.props.selectedRows]
    selectedRows.splice(
      selectedRows.findIndex(x => x.id === selectedItem.id),
      1,
    )
    this.props.setSelectedRows(selectedRows)
  }

  render() {
    const {
      row,
      isDragging,
      connectDragSource,
      connectDropTarget,
      onRowClick,
    } = this.props
    const opacity = isDragging ? 0 : 1

    return connectDragSource(
      connectDropTarget(
        <div style={{ opacity }}>
          <BookComponentStyled
            checked={
              this.props.selectedRows.length &&
              this.props.selectedRows.find(x => x.id === row.id)
            }
          >
            <Row>
              <Flex>
                <Icon> move</Icon>
                <CenterSpan>
                  <Checkbox
                    checked={
                      this.props.selectedRows.length &&
                      this.props.selectedRows.find(x => x.id === row.id)
                    }
                    name="checkbox"
                    onChange={event => {
                      if (event.target.checked) {
                        this.check(row)
                      } else {
                        this.unCheck(row)
                      }
                    }}
                  />
                </CenterSpan>
              </Flex>
              <ColumnTitle
                data-test-id="chapter-title"
                onClick={() => onRowClick(row)}
              >
                {(row.title || '').replace(/<[^>]+>/g, '')}
              </ColumnTitle>
            </Row>
            <Row secondData>
              <Column flexgrow={0}>
                <Version>
                  V{row.versionName}.{row.fileVersions.length + 1}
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
                  {'test.doc '}
                </Label>
              </Column>
            </Row>
          </BookComponentStyled>
        </div>,
      ),
    )
  }
}

const cardSource = {
  beginDrag(props) {
    return {
      index: props.index,
      listId: props.listId,
      row: cloneDeep(props.row),
    }
  },
  canDrag(props, monitor) {
    return props.canDrag
  },

  // endDrag(props, monitor) {
  //   const item = monitor.getItem()
  //   const dropResult = monitor.getDropResult()

  //   console.log(item, dropResult)
  //   // if (dropResult && dropResult.listId !== item.listId) {
  //   //   props.removeCard(item.index)
  //   // }
  // },
}

const cardTarget = {
  hover(props, monitor, component) {
    const dragIndex = monitor.getItem().index
    const hoverIndex = props.index
    const sourceListId = monitor.getItem().listId

    // Don't replace items with themselves
    if (dragIndex === hoverIndex && sourceListId === props.listId) {
      return
    }

    // Determine rectangle on screen
    const hoverBoundingRect = findDOMNode(component).getBoundingClientRect()

    // Get vertical middle
    const hoverMiddleY1 =
      (hoverBoundingRect.bottom - hoverBoundingRect.top) / 2 - 10
    const hoverMiddleY2 =
      (hoverBoundingRect.bottom - hoverBoundingRect.top) / 2 + 10

    // Determine mouse position
    const clientOffset = monitor.getClientOffset()

    // Get pixels to the top
    const hoverClientY = clientOffset.y - hoverBoundingRect.top

    if (sourceListId !== props.listId) {
      let updateIndex =
        hoverClientY > hoverMiddleY1
          ? component.props.index + 1
          : component.props.index - 1
      updateIndex = updateIndex < 0 ? 0 : updateIndex
      monitor.getItem().index = updateIndex

      component.props.changeSection(
        monitor.getItem(),
        updateIndex,
        props.listId,
      )
      return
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

    // Time to actually perform the action
    if (props.listId === sourceListId) {
      // debugger
      props.moveCard(dragIndex, hoverIndex)

      // Note: we're mutating the monitor item here!
      // Generally it's better to avoid mutations,
      // but it's good here for the sake of performance
      // to avoid expensive index searches.
      monitor.getItem().index = hoverIndex
    }
  },
}

export default flow(
  DropTarget('BOOK_COMPONENT', cardTarget, connect => ({
    connectDropTarget: connect.dropTarget(),
  })),
  DragSource('BOOK_COMPONENT', cardSource, (connect, monitor) => ({
    connectDragSource: connect.dragSource(),
    isDragging: monitor.isDragging(),
  })),
)(BookComponentRow)
