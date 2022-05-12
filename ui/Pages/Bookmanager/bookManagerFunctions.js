/* eslint-disable react/prop-types */
/* eslint-disable no-param-reassign */
/* eslint-disable no-plusplus */
import React from 'react'
import _, { cloneDeep } from 'lodash'
import moment from 'moment'

import query from './graphql'
import { Status } from '../../components'
import { getSelectedParts } from '../../common/utils'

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

const getSubList = (list, allList) => {
  const returnarray = []

  _.forEach(list, node => {
    returnarray.push({ ...allList.find(x => x.id === node), children: [] })
  })

  return returnarray
}

export const getTreeList = (list, allList) => {
  const newTree = []

  // build the list
  _.forEach(list, node => {
    newTree.push({ ...allList.find(x => x.id === node), children: [] })
  })

  // iterate to push the children
  _.forEach(newTree, node => {
    if (node.bookComponents) {
      node.children = cloneDeep(getSubList(node.bookComponents, allList)) || []

      _.forEach(node.children, nodeL1 => {
        if (nodeL1.bookComponents) {
          nodeL1.children = cloneDeep(
            getSubList(nodeL1.bookComponents, allList),
          )

          _.forEach(nodeL1.children, nodeL2 => {
            if (nodeL2.bookComponents) {
              nodeL2.children = cloneDeep(
                getSubList(nodeL2.bookComponents, allList),
              )
            }
          })
        }
      })
    }
  })

  return newTree
}

export const countComponents = ({ type, id, bookComponents }) => {
  try {
    if (!id || !bookComponents?.length || type === 'part') return 0

    let count = 0

    bookComponents.filter(x => x.id === id)

    _.forEach(bookComponents, item => {
      count += item.bookComponents?.filter(x => x === id).length
    })

    return count
  } catch {
    return 0
  }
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

  const result = data.getBook.bookComponents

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
  bookData,
}) => {
  const source = monitor.getItem()
  const sourceRow = source.row
  const returnObj = source

  // get old data from main query
  const dataUpdate =
    cloneDeep(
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
    ) || bookData

  if (!moveIndex) {
    moveIndex = 0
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

              /* eslint-disable-next-line no-unused-expressions */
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

export const bcListFlatDivison = (data, divisionId) => {
  const dt = cloneDeep(
    data?.bookComponents.filter(x => x.divisionId === divisionId) || [],
  )

  const division = data?.divisions.find(x => x.id === divisionId)

  const sortedDivisionBc = division?.bookComponents
    .map(bcID => dt.find(x => x.id === bcID))
    .filter(x => x.divisionId === divisionId)

  const returnArr = []

  _.forEach(sortedDivisionBc, item => {
    returnArr.push(item.id)

    // division book compoennts
    if (item.componentType === 'part') {
      if (item.bookComponents.length) {
        // part level 1  book compoennts
        const constainigBc = item.bookComponents.map(bcID =>
          dt.find(x => x.id === bcID),
        )

        _.forEach(constainigBc, item2 => {
          returnArr.push(item2.id)

          if (item2.componentType === 'part') {
            if (item2.bookComponents.length) {
              // part level 2  book compoennts
              returnArr.push(...item2.bookComponents)
            }
          }
        })
      }
    }
  })

  return returnArr
}

export const casheUpdate = ({ dataUpdate, divisionId, id, index, partId }) => {
  const newDivIndex = dataUpdate.divisions.findIndex(x => x.id === divisionId)

  // step 1: remove it from root if it is there
  _.forEach(dataUpdate.divisions, division => {
    const oldIndex = division.bookComponents.findIndex(x => x === id)

    if (oldIndex >= 0) {
      division.bookComponents.splice(oldIndex, 1)
    }
  })

  // step 2: check if it was previously in a part and remove it
  _.forEach(dataUpdate.parts, part => {
    const partIndex = part.bookComponents.findIndex(x => x === id)

    if (partIndex >= 0) {
      part.bookComponents.splice(partIndex, 1)
    }
  })

  if (partId) {
    // step 3: add it in the new part
    dataUpdate.parts
      .find(x => x.id === partId)
      .bookComponents.splice(index, 0, id)
  } else {
    // step 3: insert it in  its  division
    dataUpdate.divisions[newDivIndex].bookComponents.splice(index, 0, id)
  }

  return cloneDeep(dataUpdate)
}

export const LastPublishedDate = ({ bookComponent }) => {
  if (!bookComponent.publishedDate) return null
  return (
    <>
      Last Published:
      {moment
        .utc(bookComponent.publishedDate)
        .utcOffset(moment().utcOffset())
        .format('L LT')}
    </>
  )
}

export const LastUpdatedDate = ({ bookComponent }) => {
  if (!bookComponent.updated) return null
  return (
    <>
      Last Updated: &nbsp;
      {moment
        .utc(bookComponent.updated)
        .utcOffset(moment().utcOffset())
        .format('L LT')}
      &nbsp;
    </>
  )
}

export const StatusView = ({ bookComponent, book }) => {
  if (!book.settings.chapterIndependently) {
    return <Status hasBackground status={book.status} />
  }

  const revise = bookComponent.reviewsResponse.filter(
    item => item.decision === 'requestChanges',
  ).length

  const approved = bookComponent.reviewsResponse.filter(
    item => item.decision === 'approve',
  ).length

  let bcStatus = bookComponent.status
  if (bookComponent.status === 'error') bcStatus = 'errors'
  return (
    <Status
      approved={approved}
      hasBackground
      revise={revise}
      status={bcStatus}
    />
  )
}

export const getNavigationCompoennts = (bookObject, bookComponentId) => {
  let [prevComp, nextComp] = [null, null]

  if (bookObject?.bookComponents) {
    const divisionId = bookObject?.bookComponents?.find(
      x =>
        x.bookComponentVersionId === bookComponentId ||
        x.publishedVersions.some(
          y => y.bookComponentVersionId === bookComponentId,
        ),
    )?.divisionId

    const flatOrderedBookComponents = bcListFlatDivison(bookObject, divisionId)

    const curBvId = bookObject.bookComponents.find(
      x =>
        x.bookComponentVersionId === bookComponentId ||
        x.publishedVersions.some(
          y => y.bookComponentVersionId === bookComponentId,
        ),
    )?.id

    const currentIndex = flatOrderedBookComponents?.findIndex(
      x => x === curBvId,
    )

    const previousIndex = currentIndex - 1
    const nextIndex = currentIndex + 1

    if (previousIndex >= 0) {
      const previousId = flatOrderedBookComponents[previousIndex]

      const component = bookObject.bookComponents.find(x => x.id === previousId)

      if (component) {
        prevComp = component.bookComponentVersionId
      }
    }

    if (nextIndex < flatOrderedBookComponents.length) {
      const nextId = flatOrderedBookComponents[nextIndex]
      const component = bookObject.bookComponents.find(x => x.id === nextId)

      if (component) {
        nextComp = component.bookComponentVersionId
      }
    }
  }

  return { prevComp, nextComp }
}

// const bodySection = book => book.divisions.find(x => x.label === 'body')
// const treeList = book => bcListFlat({ getBook: book })

// const bodyTreeList = book =>
//   book && treeList && getTreeList(bodySection(book)?.bookComponents, treeList)

export const bodyPartsList = book => {
  const bodySection = book && book.divisions.find(x => x.label === 'body')
  const treeList = book && bcListFlat({ getBook: book })

  const bodyTreeList =
    book && treeList && getTreeList(bodySection?.bookComponents, treeList)

  return (bodyTreeList || [])
    .filter(x => x.componentType === 'part')
    .map(item => {
      return {
        id: item.id,
        title: item.title,
        parts: item.children
          .filter(x => x.componentType === 'part')
          .map(i => ({
            id: i.id,
            title: i.title,
            bookComponents: i.bookComponents,
          })),
        bookComponents: item.bookComponents,
      }
    })
}

export const selectedParentParts = ({ book, bookComponentId }) => {
  const parts = bodyPartsList(book)
  return getSelectedParts({ bookComponentId, parts })
}
