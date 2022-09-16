/* eslint-disable no-unused-vars */
/* eslint-disable no-param-reassign */
/* eslint-disable react/destructuring-assignment */
/* eslint-disable react/prop-types */
import React, { Component, useRef } from 'react'
import { useDrag, useDrop } from 'react-dnd'

import { FixedSizeList as List } from 'react-window'

import Row from './Row'

// eslint-disable-next-line no-shadow
const Rows = props => {
  // console.log(props)
  // console.log('Rows', props)
  const { index: innerIndex, data } = props
  const { root } = data

  const bookComponent = root[innerIndex]

  const ref = useRef(null)

  const [{ isDragging }, connectDrag] = useDrag({
    item: { bookComponent, type: 'BOOK_COMPONENT' },
    collect: monitor => {
      const result = {
        isDragging: monitor.isDragging(),
      }

      return result
    },
  })

  const [, connectDrop] = useDrop({
    accept: 'BOOK_COMPONENT',
    drop: () => {},
    hover({ id: draggedId }) {
      if (draggedId !== bookComponent.id) {
        // moveCard(draggedId, id)
      }
    },
  })

  connectDrag(connectDrop(ref))

  // const opacity = isDragging ? 0.5 : 1

  // const containerStyle = useMemo(() => ({ ...style, opacity }), [
  //   opacity,
  //   style,
  // ])

  return (
    <Row
      {...data}
      active={bookComponent.isActive ? 'active' : 'inactive'}
      canDrag
      // allowedStatusesToMove={allowedStatusesToMove}
      // book={book}
      // canDragItemsInDivision={canDragItemsInDivision}
      // changeSection={pushCard}
      // collapsedParts={collapsed}
      // divisionName={divisionName}
      // dragComponent={dragComponent}
      // highlight={index}
      index={innerIndex}
      key={`BookComponentRow${bookComponent.id}`}
      // listId={divisionId}
      // moveCard={moveCard}
      // onRowClick={onRowClick}
      // orderSetting={orderSetting}
      // pushOneLevelUp={pushOneLevelUp}
      // removeCard={removeCard}
      // reorderPartComponent={reorderPartComponent}
      row={bookComponent}
      // rowComponent={rowComponent}
      // selectedRows={selectedRows}
      // setCardChild={setCardChild}
      // setCollapsed={}
      // setPartIsOpen={setPartIsOpen}
      // setPartModalValues={setPartModalValues}
      // setSelectedRows={setSelectedRows}
      // showTOCLabel={showTOCLabel}
      // style={containerStyle}
      // updateOrder={updateOrder}
    />
  )
}

class Container extends Component {
  constructor(props) {
    super(props)
    this.inputField = React.createRef()
  }

  render() {
    let style = {
      minHeight: '80px',
    }
    const { props } = this

    const {
      rootComponents: root = [],
      index,
      isOver,
      testId,
      // collapsed,
    } = this.props

    if (isOver) {
      style = Object.assign(style, { border: '1px dashed grey' })
    }

    if (index) {
      this.inputField.current.scrollToItem(index, 'start')
    }

    const flatObj = []

    root.forEach(item => {
      flatObj.push({ level: 0, ...item })

      if (item.children.length > 0) {
        item.children.forEach(item1 => {
          flatObj.push({ level: 1, ...item1 })

          if (item1.children.length > 0) {
            flatObj.push(...item1.children.map(x => ({ level: 2, ...x })))
          }
        })
      }
    })

    const heightChangedHandle = thisIndex => {
      this.inputField.current.resetAfterIndex(thisIndex)
    }

    return (
      <div data-test-id={testId} style={{ ...style }}>
        <List
          className="List"
          height={Math.min(500, 89 * flatObj.length)}
          itemCount={flatObj.length}
          // itemSize={89}
          itemData={{
            root: flatObj,
            setCollapsed: itm => {
              heightChangedHandle(index)
              props.setCollapsedPart(itm)
            },
            ...props,
          }}
          itemKey={listIndex => {
            return `${flatObj[listIndex].id}-100`
          }}
          itemSize={89}
          ref={this.inputField}
        >
          {Rows}
        </List>
      </div>
    )
  }
}

export default Container
