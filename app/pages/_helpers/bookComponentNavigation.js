import { cloneDeep, forEach } from 'lodash'

export const bcListFlatDivison = (data, divisionId) => {
  const dt = cloneDeep(
    data?.bookComponents.filter(x => x.divisionId === divisionId) || [],
  )

  const division = data?.divisions.find(x => x.id === divisionId)

  const sortedDivisionBc = division?.bookComponents
    .map(bcID => dt.find(x => x.id === bcID))
    .filter(x => x.divisionId === divisionId)

  const returnArr = []

  forEach(sortedDivisionBc, item => {
    returnArr.push(item.id)

    // division book compoennts
    if (item.componentType === 'part') {
      if (item.bookComponents.length) {
        // part level 1  book compoennts
        const constainigBc = item.bookComponents.map(bcID =>
          dt.find(x => x.id === bcID),
        )

        forEach(constainigBc, item2 => {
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

export const getNavigationComponents = (bookObject, bookComponentId) => {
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
