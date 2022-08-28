/* eslint-disable react/prefer-stateless-function */
/* eslint-disable react/destructuring-assignment */
/* eslint-disable react/prop-types */
import React, { Component } from 'react'
import { map } from 'lodash'
import { countComponents } from '../bookManagerFunctions'
// import Row from './Row'
import PermissionsGate from '../../../common/PermissionsGate'
import { SelectContext } from './SelectContext'

const canDragComp = ({
  allowedStatusesToMove,
  row,
  canDragItemsInDivision,
  divisionName,
  workflow,
}) => {
  const { componentType, status } = row
  // always allow drag for parts and  any component in front & back Matter
  if (divisionName !== 'body' || componentType === 'part') return true

  // Allowed list of statuses of components to drag and drop
  if (!allowedStatusesToMove.includes(status)) {
    return false
  }

  return canDragItemsInDivision
}

const disableCheck = comp => {
  // eslint-disable-next-line no-underscore-dangle
  return comp.__typename !== 'Book' && comp.status === 'converting'
}

const test = {}

class BookComponentRow extends Component {
  // eslint-disable-next-line react/static-property-placement
  static contextType = SelectContext
  // eslint-disable-next-line no-useless-constructor
  constructor(props) {
    super(props)
  }

  render() {
    const {
      row,
      onRowClick,
      index,
      book = { bookComponents: [] },
      collapsedParts,
      setCollapsed,
      setPartIsOpen,
      setPartModalValues,
      rowComponent: RowComponent,
      updateOrder,
      canDragItemsInDivision,
      divisionName,
      changeSection,
      listId,
      selectedRows,
      allowedStatusesToMove,
      orderSetting,
      showTOCLabel,
      style,
    } = this.props

    test[row.id] = false

    const workflow = book?.workflow

    const that = this

    const Row = React.memo(() => {
      return (
        <RowComponent
          book={book}
          canDrag={canDragComp({
            row,
            canDragItemsInDivision,
            divisionName,
            workflow,
            allowedStatusesToMove,
          })}
          changeSection={changeSection}
          collapsed={
            collapsedParts && collapsedParts.findIndex(x => x === row.id) > -1
          }
          counter={countComponents({
            type: row?.componentType,
            id: row?.id,
            bookComponents: book?.bookComponents || [],
          })}
          currentItem={that.context.currentItem}
          disableCheck={disableCheck(row)}
          divisionName={divisionName}
          index={index}
          key={`l0${row.id}`}
          listId={listId}
          onRowClick={onRowClick}
          orderSetting={orderSetting}
          props={that.props}
          row={row}
          selectedRows={that.context.selectedRows}
          setCollapsed={() => setCollapsed(row.id)}
          setPartIsOpen={setPartIsOpen}
          setPartModalValues={setPartModalValues}
          showTOCLabel={showTOCLabel}
          style={style}
          updateOrder={updateOrder}
          updateSelection={that.context.updateSelection}
        >
          {row.children &&
            map(row.children, (rowL1, keyL1) => (
              <RowComponent
                book={book}
                canDrag={canDragComp({
                  allowedStatusesToMove,
                  row: rowL1,
                  canDragItemsInDivision,
                  divisionName,
                  workflow,
                })}
                changeSection={changeSection}
                collapsed={
                  collapsedParts &&
                  collapsedParts.findIndex(x => x === rowL1.id) > -1
                }
                counter={countComponents({
                  type: rowL1.componentType,
                  id: rowL1.id,
                  bookComponents: book?.bookComponents,
                })}
                disableCheck={disableCheck(rowL1)}
                divisionName={divisionName}
                index={keyL1}
                key={`l1${rowL1.id}`}
                listId={listId}
                // index={`${index}.${keyL1}`}
                marginChildren="30px"
                onRowClick={onRowClick}
                orderSetting={orderSetting}
                props={that.props}
                row={rowL1}
                selectedRows={selectedRows}
                setCollapsed={() => setCollapsed(rowL1.id)}
                setPartIsOpen={setPartIsOpen}
                setPartModalValues={setPartModalValues}
                showTOCLabel={showTOCLabel}
                updateOrder={updateOrder}
              >
                {rowL1.children &&
                  map(rowL1.children, (rowL2, keyL2) => (
                    <div>
                      <RowComponent
                        book={book}
                        canDrag={canDragComp({
                          allowedStatusesToMove,
                          row: rowL2,
                          canDragItemsInDivision,
                          divisionName,
                          workflow,
                        })}
                        changeSection={changeSection}
                        collapsed={
                          collapsedParts &&
                          collapsedParts.findIndex(x => x === rowL2.id) > -1
                        }
                        counter={countComponents({
                          type: rowL2.componentType,
                          id: rowL2.id,
                          bookComponents: book?.bookComponents,
                        })}
                        disableCheck={disableCheck(rowL2)}
                        divisionName={divisionName}
                        // index={`${index}.${keyL1}.${keyL2}`}
                        index={keyL2}
                        key={`l2${rowL2.id}`}
                        listId={listId}
                        marginChildren="60px"
                        onRowClick={onRowClick}
                        orderSetting={orderSetting}
                        props={that.props}
                        row={rowL2}
                        selectedRows={selectedRows}
                        setCollapsed={() => setCollapsed(rowL2.id)}
                        showTOCLabel={showTOCLabel}
                        updateOrder={updateOrder}
                      />
                    </div>
                  ))}
              </RowComponent>
            ))}
        </RowComponent>
      )
    }, [
      (() => {
        if (row.id === this.context.currentItem) {
          test[row.id] = !test[row.id]
        }

        return test[row.id]
      })(),
    ])

    return (
      <PermissionsGate scopes={['view-book-component']}>
        <Row key={5} />
      </PermissionsGate>
    )
  }
}

export default BookComponentRow
