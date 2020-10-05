/* eslint-disable no-restricted-syntax */
/* eslint-disable no-labels */
/* eslint-disable no-unused-labels */
/* eslint-disable no-unused-expressions */
/* eslint-disable no-param-reassign */
/* eslint-disable react/no-find-dom-node */
/* eslint-disable react/prop-types */
import React, { Component } from 'react'
// import { findDOMNode } from 'react-dom'
import _ from 'lodash'
// import { DragSource, DropTarget } from 'react-dnd'
// import flow from 'lodash/flow'
// import ConstantsContext from '../../../../../client/app/constantsContext'
import Row from './Row'

const canDragComp = (comp, canDrag, divisionName) => {
  if (divisionName !== 'body' || comp.componentType === 'part') return true
  return canDrag
}
class BookComponentRow extends Component {
  // eslint-disable-next-line no-useless-constructor
  constructor(props) {
    super(props)
    this.state = { collapsed: false }
  }

  componentDidUpdate(prevProps) {
    // Typical usage (don't forget to compare props):
    if (this.props.collapseAll !== prevProps.collapseAll) {
      // eslint-disable-next-line react/no-did-update-set-state
      this.setState(state => ({
        collapsed: this.props.collapseAll,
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
    const {
      row,
      // connectDropTarget,
      // connectDragSource,
      onRowClick,
      index,
    } = this.props

    const setCollapsed = () => {
      this.setState(state => ({
        collapsed: !state.collapsed,
      }))
    }
    const setCollapsedL1 = () => {
      this.setState(state => ({
        collapsedL1: !state.collapsedL1,
      }))
    }
    const setCollapsedL2 = () => {
      this.setState(state => ({
        collapsedL2: !state.collapsedL2,
      }))
    }
    row.componentType === 'part' ? (row.onRowClick = null) : null

    return (
      <Row
        canDrag={canDragComp(row, this.props.canDrag, this.props.divisionName)}
        changeSection={this.props.changeSection}
        check={this.check}
        // divisionName={this.props.divisionName}
        collapsed={this.state.collapsed}
        index={index}
        key={`l0${row.id}`}
        listId={this.props.listId}
        onRowClick={row.componentType === 'part' ? null : onRowClick}
        props={this.props}
        row={row}
        selectedRows={this.props.selectedRows}
        setCollapsed={setCollapsed}
        unCheck={this.unCheck}
      >
        {row.children &&
          _.map(row.children, rowL1 => (
            <>
              {rowL1.componentType === 'part' ? (row.onRowClick = null) : null}
              <Row
                canDrag={canDragComp(
                  rowL1,
                  this.props.canDrag,
                  this.props.divisionName,
                )}
                changeSection={this.props.changeSection}
                check={this.check}
                collapsed={this.state.collapsedL1}
                key={`l1${rowL1.id}`}
                listId={this.props.listId}
                marginChildren="30px"
                onRowClick={rowL1.componentType === 'part' ? null : onRowClick}
                props={this.props}
                row={rowL1}
                selectedRows={this.props.selectedRows}
                setCollapsed={setCollapsedL1}
                unCheck={this.unCheck}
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
                        collapsed={this.state.collapsedL2}
                        key={`l2${rowL2.id}`}
                        listId={this.props.listId}
                        marginChildren="60px"
                        onRowClick={
                          rowL2.componentType === 'part' ? null : onRowClick
                        }
                        props={this.props}
                        row={rowL2}
                        selectedRows={this.props.selectedRows}
                        setCollapsed={setCollapsedL2}
                        unCheck={this.unCheck}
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
