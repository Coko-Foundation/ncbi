/* eslint-disable react/jsx-sort-props */
/* eslint-disable no-restricted-syntax */
/* eslint-disable no-labels */
/* eslint-disable no-unused-labels */
/* eslint-disable no-unused-expressions */
/* eslint-disable no-param-reassign */
/* eslint-disable react/no-find-dom-node */
/* eslint-disable react/prop-types */
import React, { Component } from 'react'
import _ from 'lodash'
import Row from './Row'

const canDragComp = (comp, canDrag, divisionName) => {
  if (divisionName !== 'body' || comp.componentType === 'part') return true
  return canDrag
}

const nullfunction = () => {
  return
}

class BookComponentRow extends Component {
  // eslint-disable-next-line no-useless-constructor
  constructor(props) {
    super(props)
    this.state = { parts: [] }
  }

  componentDidUpdate(prevProps) {
    if (this.props.collapseAll !== prevProps.collapseAll) {
      this.props.collapseAll
        ? // eslint-disable-next-line react/no-did-update-set-state
          this.setState(state => ({
            parts: [this.props.row.id],
          })) // eslint-disable-next-line react/no-did-update-set-state
        : this.setState(state => ({
            parts: [],
          }))
    }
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
    const { row, onRowClick, index, book } = this.props

    const setCollapsed1 = partId => {
      this.setState(state => {
        const indx = state.parts.findIndex(x => x === partId)
        if (indx < 0) {
          state.parts.push(partId)
        } else {
          state.parts.splice(indx, 1)
        }
        return {
          parts: state.parts,
        }
      })
    }

    return (
      <Row
        canDrag={canDragComp(row, this.props.canDrag, this.props.divisionName)}
        changeSection={this.props.changeSection}
        check={this.check}
        index={index}
        key={`l0${row.id}`}
        listId={this.props.listId}
        onRowClick={row.componentType === 'part' ? nullfunction : onRowClick}
        props={this.props}
        row={row}
        selectedRows={this.props.selectedRows}
        collapsed={this.state.parts?.findIndex(x => x === row.id) > -1}
        setCollapsed={() => setCollapsed1(row.id)}
        unCheck={this.unCheck}
        book={book}
      >
        {row.children &&
          _.map(row.children, rowL1 => (
            <>
              <Row
                canDrag={canDragComp(
                  rowL1,
                  this.props.canDrag,
                  this.props.divisionName,
                )}
                changeSection={this.props.changeSection}
                check={this.check}
                key={`l1${rowL1.id}`}
                listId={this.props.listId}
                marginChildren="30px"
                onRowClick={
                  rowL1.componentType === 'part' ? nullfunction : onRowClick
                }
                props={this.props}
                row={rowL1}
                selectedRows={this.props.selectedRows}
                collapsed={
                  this.state.parts?.findIndex(x => x === rowL1.id) > -1
                }
                setCollapsed={() => setCollapsed1(rowL1.id)}
                unCheck={this.unCheck}
                book={book}
              >
                {rowL1.children &&
                  _.map(rowL1.children, rowL2 => (
                    <div>
                      <Row
                        canDrag={canDragComp(
                          rowL2,
                          this.props.canDrag,
                          this.props.divisionName,
                        )}
                        changeSection={this.props.changeSection}
                        check={this.check}
                        key={`l2${rowL2.id}`}
                        listId={this.props.listId}
                        marginChildren="60px"
                        onRowClick={
                          rowL2.componentType === 'part'
                            ? nullfunction
                            : onRowClick
                        }
                        props={this.props}
                        row={rowL2}
                        selectedRows={this.props.selectedRows}
                        collapsed={
                          this.state.parts?.findIndex(x => x === rowL2.id) > -1
                        }
                        setCollapsed={() => setCollapsed1(rowL2.id)}
                        unCheck={this.unCheck}
                        book={book}
                      />
                    </div>
                  ))}
              </Row>
            </>
          ))}
      </Row>
    )
  }
}
export default BookComponentRow
