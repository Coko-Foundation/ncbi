/* eslint-disable react/destructuring-assignment */
/* eslint-disable react/prop-types */
import React, { Component } from 'react'
import _ from 'lodash'
// import Row from './Row'

const canDragComp = (comp, canDrag, divisionName, workflow) => {
  if (divisionName !== 'body' || comp.componentType === 'part') return true
  if (workflow === 'xml') return canDrag
  if (!['loading-preview', 'loading-errors', 'preview'].includes(comp.status))
    return false
  return canDrag
}

const disableCheck = comp => {
  // eslint-disable-next-line no-underscore-dangle
  return comp.__typename !== 'Book' && comp.status === 'converting'
}

class BookComponentRow extends Component {
  // eslint-disable-next-line no-useless-constructor
  constructor(props) {
    super(props)
  }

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
      onRowClick,
      index,
      book,
      collapsedParts,
      setCollapsed,
      setPartIsOpen,
      setPartModalValues,
      rowComponent: RowComponent,
      updateOrder,
    } = this.props

    // const allowClick = rowData => rowData.componentType === 'part'

    return (
      <RowComponent
        book={book}
        canDrag={canDragComp(
          row,
          this.props.canDrag,
          this.props.divisionName,
          book?.workflow,
        )}
        changeSection={this.props.changeSection}
        check={this.check}
        collapsed={
          collapsedParts && collapsedParts.findIndex(x => x === row.id) > -1
        }
        disableCheck={disableCheck(row)}
        divisionName={this.props.divisionName}
        index={index}
        key={`l0${row.id}`}
        listId={this.props.listId}
        onRowClick={onRowClick}
        props={this.props}
        row={row}
        selectedRows={this.props.selectedRows}
        setCollapsed={() => setCollapsed(row.id)}
        setPartIsOpen={setPartIsOpen}
        setPartModalValues={setPartModalValues}
        unCheck={this.unCheck}
        updateOrder={updateOrder}
      >
        {row.children &&
          _.map(row.children, (rowL1, keyL1) => (
            <RowComponent
              book={book}
              canDrag={canDragComp(
                rowL1,
                this.props.canDrag,
                this.props.divisionName,
              )}
              changeSection={this.props.changeSection}
              check={this.check}
              collapsed={
                collapsedParts &&
                collapsedParts.findIndex(x => x === rowL1.id) > -1
              }
              disableCheck={disableCheck(rowL1)}
              divisionName={this.props.divisionName}
              index={keyL1}
              key={`l1${rowL1.id}`}
              listId={this.props.listId}
              // index={`${index}.${keyL1}`}
              marginChildren="30px"
              onRowClick={onRowClick}
              props={this.props}
              row={rowL1}
              selectedRows={this.props.selectedRows}
              setCollapsed={() => setCollapsed(rowL1.id)}
              setPartIsOpen={setPartIsOpen}
              setPartModalValues={setPartModalValues}
              unCheck={this.unCheck}
              updateOrder={updateOrder}
            >
              {rowL1.children &&
                _.map(rowL1.children, (rowL2, keyL2) => (
                  <div>
                    <RowComponent
                      book={book}
                      canDrag={canDragComp(
                        rowL2,
                        this.props.canDrag,
                        this.props.divisionName,
                      )}
                      changeSection={this.props.changeSection}
                      check={this.check}
                      collapsed={
                        collapsedParts &&
                        collapsedParts.findIndex(x => x === rowL2.id) > -1
                      }
                      disableCheck={disableCheck(rowL2)}
                      divisionName={this.props.divisionName}
                      // index={`${index}.${keyL1}.${keyL2}`}
                      index={keyL2}
                      key={`l2${rowL2.id}`}
                      listId={this.props.listId}
                      marginChildren="60px"
                      onRowClick={onRowClick}
                      props={this.props}
                      row={rowL2}
                      selectedRows={this.props.selectedRows}
                      setCollapsed={() => setCollapsed(rowL2.id)}
                      unCheck={this.unCheck}
                      updateOrder={updateOrder}
                    />
                  </div>
                ))}
            </RowComponent>
          ))}
      </RowComponent>
    )
  }
}

export default BookComponentRow
