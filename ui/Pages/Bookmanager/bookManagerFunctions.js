/* eslint-disable no-param-reassign */
/* eslint-disable no-unused-expressions */
/* eslint-disable no-plusplus */
import _, { cloneDeep } from 'lodash'
import query from './graphql'

const PART = 'part'

export const arrayMove = (array, oldIndex, newIndex) => {
  const arr = cloneDeep(array)

  if (newIndex >= arr.length) {
    let k = newIndex - arr.length + 1

    while (k--) {
      arr.push(undefined)
    }
  }

  arr.splice(newIndex, 0, arr.splice(oldIndex, 1)[0])
  return arr // for testing
}

export const unflatten = arr => {
  const tree = []
  let mappedArr = {}
  let arrElem
  let mappedElem

  // First map the nodes of the array to an object -> create a hash table.
  for (let i = 0, len = arr.length; i < len; i++) {
    arrElem = cloneDeep({ ...arr[i] })
    mappedArr[arrElem.id] = arrElem
    mappedArr[arrElem.id].children = []
    mappedArr = cloneDeep(mappedArr)
  }

  // eslint-disable-next-line no-restricted-syntax
  for (const id in mappedArr) {
    // eslint-disable-next-line no-prototype-builtins
    if (mappedArr.hasOwnProperty(id)) {
      mappedElem = {}
      mappedElem = mappedArr[id]

      // If the element is not at the root level, add it to its parent array of children.
      if (mappedElem.parentid) {
        // eslint-disable-next-line no-unused-expressions
        mappedElem?.parentid && mappedArr[mappedElem?.parentid]?.children
          ? mappedArr[mappedElem?.parentid].children.push(mappedElem)
          : null

        if (mappedElem.children) {
          mappedElem.children = cloneDeep(
            sortedBookComponents(
              mappedElem.children,
              mappedElem.bookComponents,
            ),
          )
        }

        // eslint-disable-next-line no-loop-func
        if (!arr.find(b => b.id === mappedElem.parentid)) {
          tree.push(cloneDeep(mappedElem))
        }
      }
      // If the element is at the root level, add it to first level elements array.
      else {
        if (mappedElem.children) {
          mappedElem.children = cloneDeep(
            sortedBookComponents(
              mappedElem.children,
              mappedElem.bookComponents,
            ),
          )
        }

        tree.push(mappedElem)
      }
    }
  }

  return tree
}

export const sortedBookComponents = (collection, orderdIds) => {
  const sortedCollection = _.sortBy(unflatten(collection), item =>
    orderdIds.indexOf(item.id),
  )

  return cloneDeep(sortedCollection)
}

export const pushCardFn = (
  bookComponent,
  index,
  sectionId,
  client,
  data,
  section,
) => {
  const dataUpdate = cloneDeep(
    client.readQuery({
      query: query.GET_BOOK_USERS,
      variables: {
        id: data.getBook.id,
        input: {
          skip: 0,
          sort: { direction: 'asc', field: ['username'] },
          take: 10,
        },
      },
    }),
  )

  // division where book compoennt is moved to
  const foundDivision = section
  const foundDivisionComponents = foundDivision.bookComponents || []

  // previous devision
  const previousDivision = data.getBook.divisions.find(
    div => div.id === bookComponent.listId,
  )

  const previousDivisionComponents = previousDivision?.bookComponents || []

  const componentId = bookComponent.row.id
  bookComponent.listId = sectionId

  const foundIndex = previousDivision.bookComponents.findIndex(
    b => b === componentId,
  )

  if (foundIndex > -1) {
    // we are removing from one section, and puting in another one
    previousDivisionComponents.splice(foundIndex, 1)
    foundDivisionComponents.push(bookComponent.row.id)
  }

  client.writeQuery({
    data: previousDivision,
    id: `Division:${previousDivision.id}`,
  })
  client.writeQuery({
    data: bookComponent.row,
    id: `BookComponent:${bookComponent.row.id}`,
  })
  client.writeQuery({
    data: foundDivision,
    id: `Division:${sectionId}`,
  })
  dataUpdate.getBook.divisions = cloneDeep(dataUpdate.getBook.divisions).map(
    div => {
      if (div.id === previousDivision.id) {
        return previousDivision
      }

      if (div.id === sectionId) {
        return foundDivision
      }

      return div
    },
  )

  const bcOrdered = []
  _.forEach(dataUpdate.getBook.divisions, item => {
    bcOrdered.push(...item.bookComponents)
  })
  const result = sortedBookComponents(data.getBook.bookComponents, bcOrdered)

  dataUpdate.getBook.bookComponents = _.set(result)

  return dataUpdate
}

export const dragComponentFn = async ({
  operation,
  monitor,
  targetRow,
  moveIndex,
  client,
  data,
}) => {
  const source = monitor.getItem()
  const sourceRow = source.row
  const returnObj = source

  // get old data from main query
  const dataUpdate = cloneDeep(
    client.readQuery({
      query: query.GET_BOOK_USERS,
      variables: {
        id: data.getBook.id,
        input: {
          skip: 0,
          sort: { direction: 'asc', field: ['username'] },
          take: 10,
        },
      },
    }),
  )

  if (!moveIndex) {
    const divComps = dataUpdate.getBook.divisions.find(
      x => x.id === targetRow.divisionId,
    )

    moveIndex =
      divComps.bookComponents.findIndex(x => x === targetRow.id) || null
  }

  const divisions = cloneDeep(dataUpdate.getBook.divisions)
  const parts = cloneDeep(dataUpdate.getBook.parts)
  const partBc = dataUpdate.getBook.parts.find(x => x.id === targetRow.parentid)

  switch (operation) {
    case 'moveCard':
      // if nested rows reorderPartComponent
      if (targetRow.parentid) {
        if (partBc) {
          const newIndex = partBc.bookComponents.findIndex(
            x => x === targetRow.id,
          )

          const oldIndex = partBc.bookComponents.findIndex(
            x => x === sourceRow.id,
          )

          partBc.bookComponents = arrayMove(
            partBc.bookComponents,
            oldIndex,
            newIndex,
          )

          await dataUpdate.getBook.parts.map(i => {
            if (i.id === partBc.id) {
              return partBc
            }

            return i
          })
        }
      }

      //  else {
      //   console.log('empty logic')
      // }
      // move book component insede  division (first level)
      dataUpdate.getBook.divisions = divisions.map(div => {
        if (div.id === targetRow.divisionId) {
          const dIndex = div.bookComponents.findIndex(x => x === sourceRow.id)
          const mIndex = div.bookComponents.findIndex(x => x === targetRow.id)
          const updatedBC = arrayMove(div.bookComponents, dIndex, mIndex)
          div.bookComponents = cloneDeep(updatedBC)
          return div
        }

        return div
      })

      source.index = moveIndex

      break
    case 'setCardChild':
      // 1.set book component id in target part
      dataUpdate.getBook.parts = await cloneDeep(
        parts.map(p => {
          const bc = cloneDeep(p.bookComponents)

          if (p.id === targetRow.id) {
            const index = bc.findIndex(x => x === sourceRow.id)

            if (index === -1) {
              bc.push(sourceRow.id)
              p.bookComponents = bc
            }
          } else {
            const index = bc.findIndex(x => x === sourceRow.id)

            if (index > -1) {
              bc.splice(index, 1)
            }

            p.bookComponents = bc
          }

          return p
        }),
      )

      // 2. update book component part id
      dataUpdate.getBook.bookComponents = cloneDeep(
        dataUpdate.getBook.bookComponents.map(itm => {
          if (itm.id === sourceRow.id) {
            itm.parentid = targetRow.id
          }

          return itm
        }),
      )
      returnObj.row.parentid = targetRow.id
      returnObj.index = targetRow.bookComponents?.length
      break

    case 'pushOneLevelUp': {
      // 1. remove book componentid in current part
      let parentPart = null
      // eslint-disable-next-line no-unused-vars
      let parentIndex

      const myFirstPromise = new Promise((resolve, reject) => {
        dataUpdate.getBook.parts = cloneDeep(
          parts.map((p, partIndex) => {
            const bc = cloneDeep(p.bookComponents)

            if (p.id === sourceRow.parentid) {
              parentIndex = partIndex

              const index = bc?.findIndex(x => x === sourceRow.id)

              if (index > -1) {
                bc.splice(index, 1)
                p.bookComponents = bc?.length ? bc : []

                if (
                  dataUpdate.getBook.bookComponents.find(x => x.id === p.id)
                    .parentid
                ) {
                  parentPart = dataUpdate.getBook.bookComponents.find(
                    x => x.id === p.id,
                  ).parentid
                }
              }

              return p
            }

            // if possible, put it in parent of parent
            if (parentPart && p.id === parentPart) {
              bc.push(sourceRow.id)
              p.bookComponents = bc
            }

            return p
          }),
        )
        resolve('Success!')
      })

      await myFirstPromise.then(() => {
        const prevParentId = sourceRow.parentid
        // remove item from parent book camponents
        dataUpdate.getBook.bookComponents = cloneDeep(
          dataUpdate.getBook.bookComponents.map(itm => {
            if (itm.id === prevParentId) {
              const index = itm.bookComponents.findIndex(
                x => x === sourceRow.id,
              )

              const childrenindex = itm.children
                ? itm.children.findIndex(x => x.id === sourceRow.id)
                : -1

              itm.bookComponents.splice(index, 1)

              childrenindex > -1 ? itm.children?.splice(childrenindex, 1) : null
            }

            // 2. bookComponents parent id update
            if (itm.id === sourceRow.id) {
              itm.parentid = parentPart
              return itm
            }

            return itm
          }),
        )
        dataUpdate.getBook.bookComponents = cloneDeep(
          dataUpdate.getBook.bookComponents.map(itm => {
            if (itm.id === sourceRow.id) {
              itm.parentid = parentPart
              return itm
            }

            return itm
          }),
        )

        const partslength = dataUpdate.getBook.bookComponents.filter(
          x => x.componentType === PART,
        )

        returnObj.row.parentid = parentPart
        returnObj.index = (partslength.length || 0) + 1
      })

      break
    }

    default:
      break
  }

  return { returnObj, dataUpdate }
}

export const bcListFlat = data => {
  const bcFullList = cloneDeep([...data?.getBook.bookComponents])
  const bcFullList1 = cloneDeep([...data?.getBook.bookComponents])
  const returnArr = []
  _.forEach(bcFullList, item => {
    const returnItem = { ...item, parentid: null }
    _.forEach(bcFullList1, i => {
      if (item.id === i.id) return null

      if (
        item.id !== i.id &&
        i.bookComponents.findIndex(el => el === item.id) > -1
      ) {
        returnItem.parentid = i.id
        return false
      }

      return true
    })
    returnArr.push(returnItem)
  })
  return returnArr
}
