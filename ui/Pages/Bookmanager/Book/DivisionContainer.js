/* eslint-disable no-restricted-globals */
/* eslint-disable react/no-string-refs */
/* eslint-disable class-methods-use-this */
/* eslint-disable no-underscore-dangle */
/* eslint-disable react/destructuring-assignment */
/* eslint-disable react/prop-types */
import React, { Component } from 'react'
import { DropTarget } from 'react-dnd'

import { List, AutoSizer } from 'react-virtualized'

import BookComponentRow from './BookComponentRow'
import { Notification } from '../../../components'
import Row from './Row'

class Container extends Component {
  constructor(props, context) {
    super(props, context)

    this.state = {
      listHeight: 300,
      listRowHeight: 50,
      overscanRowCount: 10,
      rowCount: 200,
      scrollToIndex: undefined,
      showScrollingPlaceholder: false,
      useDynamicRowHeight: false,
    }

    this._getRowHeight = this._getRowHeight.bind(this)
    this._onRowCountChange = this._onRowCountChange.bind(this)
    this._onScrollToRowChange = this._onScrollToRowChange.bind(this)
    this._rowRenderer = this._rowRenderer.bind(this)
  }

  _getDatum(index) {
    const { rootComponents } = this.props

    return rootComponents[index]
  }

  _getRowHeight({ index }) {
    return this._getDatum(index).length
  }

  _onRowCountChange(event) {
    const rowCount = parseInt(event.target.value, 10) || 0

    this.setState({ rowCount })
  }

  _onScrollToRowChange(event) {
    const { rowCount } = this.state
    let scrollToIndex = Math.min(rowCount - 1, parseInt(event.target.value, 10))

    if (isNaN(scrollToIndex)) {
      scrollToIndex = undefined
    }

    this.setState({ scrollToIndex })
  }

  _rowRenderer({ index, isScrolling, key, style }) {
    const { book, setPartIsOpen, setPartModalValues } = this.props

    const {
      canDragItemsInDivision,
      pushCard,
      collapsed,
      divisionName,
      dragComponent,
      divisionId,
      moveCard,
      onRowClick,
      pushOneLevelUp,
      removeCard,
      reorderPartComponent,
      selectedRows,
      setCardChild,
      setCollapsedPart,
      setSelectedRows,
      updateOrder,
      rowComponent = Row,
      allowedStatusesToMove,
      orderSetting,
      showTOCLabel,
    } = this.props

    const { showScrollingPlaceholder } = this.state

    if (showScrollingPlaceholder && isScrolling) {
      return (
        <div key={key} style={style}>
          Scrolling...
        </div>
      )
    }

    const bookComponent = this._getDatum(index)

    if (!bookComponent || !bookComponent.id) return null
    return (
      <BookComponentRow
        allowedStatusesToMove={allowedStatusesToMove}
        book={book}
        canDragItemsInDivision={canDragItemsInDivision}
        changeSection={pushCard}
        collapsedParts={collapsed}
        divisionName={divisionName}
        dragComponent={dragComponent}
        index={index}
        key={`BookComponentRow${bookComponent.id}`}
        listId={divisionId}
        moveCard={moveCard}
        onRowClick={onRowClick}
        orderSetting={orderSetting}
        pushOneLevelUp={pushOneLevelUp}
        removeCard={removeCard}
        reorderPartComponent={reorderPartComponent}
        row={bookComponent}
        rowComponent={rowComponent}
        selectedRows={selectedRows}
        setCardChild={setCardChild}
        setCollapsed={setCollapsedPart}
        setPartIsOpen={setPartIsOpen}
        setPartModalValues={setPartModalValues}
        setSelectedRows={setSelectedRows}
        showTOCLabel={showTOCLabel}
        updateOrder={updateOrder}
      />
    )
  }

  render() {
    if (this.props.rootComponents.length === 0) return <></>

    const {
      listHeight,
      listRowHeight,
      overscanRowCount,
      rowCount,
      scrollToIndex,
      useDynamicRowHeight,
    } = this.state

    const { connectDropTarget } = this.props

    let style = {
      minHeight: '80px',
    }

    const { isOver, testId } = this.props

    if (isOver) {
      style = Object.assign(style, { border: '1px dashed grey' })
    }

    return connectDropTarget(
      <div data-test-id={testId} style={{ ...style }}>
        <AutoSizer disableHeight>
          {({ width }) => (
            <List
              height={listHeight}
              overscanRowCount={overscanRowCount}
              ref="List"
              rowCount={rowCount}
              rowHeight={
                useDynamicRowHeight ? this._getRowHeight : listRowHeight
              }
              rowRenderer={this._rowRenderer}
              scrollToIndex={scrollToIndex}
              width={width}
            />
          )}
        </AutoSizer>

        {/* {rootComponents.map(
          (bookComponent, i) =>
            bookComponent.title && (
              <BookComponentRow
                allowedStatusesToMove={allowedStatusesToMove}
                book={book}
                canDragItemsInDivision={canDragItemsInDivision}
                changeSection={pushCard}
                collapsedParts={collapsed}
                divisionName={divisionName}
                dragComponent={dragComponent}
                index={i}
                key={`BookComponentRow${bookComponent.id}`}
                listId={divisionId}
                moveCard={moveCard}
                onRowClick={onRowClick}
                orderSetting={orderSetting}
                pushOneLevelUp={pushOneLevelUp}
                removeCard={removeCard}
                reorderPartComponent={reorderPartComponent}
                row={bookComponent}
                rowComponent={rowComponent}
                selectedRows={selectedRows}
                setCardChild={setCardChild}
                setCollapsed={setCollapsedPart}
                setPartIsOpen={setPartIsOpen}
                setPartModalValues={setPartModalValues}
                setSelectedRows={setSelectedRows}
                showTOCLabel={showTOCLabel}
                updateOrder={updateOrder}
              />
            ),
        )} */}
      </div>,
    )
  }
}

const bookComponentTarget = {
  drop(props, monitor, component) {
    const sourceObj = monitor.getItem()

    if (sourceObj.listId !== component.props.divisionId) {
      Notification({
        type: 'danger',
        message: "Can't change divisions",
      })
    } else {
      props.updateOrder(sourceObj)
    }
  },
}

export default DropTarget(
  'BOOK_COMPONENT',
  bookComponentTarget,
  (connect, monitor) => ({
    canDrop: monitor.canDrop(),
    connectDropTarget: connect.dropTarget(),
    isOver: monitor.isOver(),
  }),
)(Container)
