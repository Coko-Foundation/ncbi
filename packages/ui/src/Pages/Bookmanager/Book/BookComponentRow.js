/* eslint-disable react/no-find-dom-node */
/* eslint-disable no-plusplus */
/* eslint-disable no-debugger */
/* eslint-disable no-param-reassign */
/* eslint-disable react/prop-types */
import React, { Component } from 'react'
import { findDOMNode } from 'react-dom'
import styled from 'styled-components'
import moment from 'moment'
import { Checkbox } from '@pubsweet/ui'
import { DragSource, DropTarget } from 'react-dnd'
import { cloneDeep } from 'lodash'
import flow from 'lodash/flow'
import ConstantsContext from '../../../../../client/app/constantsContext'

const BookComponentStyled = styled.div`
  background-color: white;
  cursor: move;
  display: flex;
  height: 50px;
  border-bottom: 1px solid #eee;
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
          <BookComponentStyled>
            <Column width="25px">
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
            </Column>
            <ColumnTitle
              onClick={() => onRowClick(row)}
              data-test-id="chapter-title"
            >
              {(row.title || '').replace(/<[^>]+>/g, '')}
            </ColumnTitle>
            <Column onClick={() => onRowClick(row)}>
              <CenterSpan>{row.versionName}</CenterSpan>
            </Column>
            <Column onClick={() => onRowClick(row)} width="150px">
              <CenterSpan>
                {row.publishedDate
                  ? moment
                      .utc(row.publishedDate)
                      .utcOffset(moment().utcOffset())
                      .format('L LT')
                  : '-'}
              </CenterSpan>
            </Column>
            <Column onClick={() => onRowClick(row)}>
              <CenterSpan>
                {this.context.s(`bookComponent.status.${row.status}`)}
              </CenterSpan>
            </Column>
            <Column width="200px">
              {moment
                .utc(row.updated)
                .utcOffset(moment().utcOffset())
                .format('L LT')}
            </Column>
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
