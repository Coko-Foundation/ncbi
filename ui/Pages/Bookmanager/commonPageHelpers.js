const moveSearch = ({
  searchTerm,
  divisionId,
  repeatChapters,
  autoSorted,
  selectedRows,
  bookId,
  searchFn,
}) => {
  const criteria = [
    {
      field: 'bookId',
      operator: {
        eq: bookId,
      },
    },
    {
      field: 'divisionId',
      operator: {
        eq: divisionId,
      },
    },
    {
      or: [
        {
          field: 'title',
          operator: {
            containsAny: searchTerm,
          },
        },
        {
          field: 'title',
          operator: {
            contains: searchTerm,
          },
        },
      ],
    },
    {
      field: 'id',
      operator: {
        notin: selectedRows,
      },
    },
  ]

  if (repeatChapters || autoSorted) {
    criteria.push({
      field: 'componentType',
      operator: {
        eq: 'part',
      },
    })
  }

  return searchFn({
    variables: {
      input: {
        search: {
          criteria,
        },
      },
    },
  })
}

const parseMoveSearchData = (data, divisions) => {
  const parsedData = []

  data.searchBookComponents.results.forEach(bc => {
    const { id, title, componentType, isDuplicate, parts, division } = bc
    const belongsToParts = parts.length > 0

    const divisionComponentIds = divisions?.find(d => d.id === division.id)
      ?.fullBookComponents

    if (!divisionComponentIds) {
      console.error(
        `Parse move data: Cannot find component ids for division id ${division.id}!`,
      )

      return
    }

    const isInDivision = divisionComponentIds.includes(bc.id)

    const itemCore = {
      id,
      title,
      componentType,
      isDuplicate,
    }

    if (isInDivision) {
      parsedData.push({
        ...itemCore,
        key: id,
        parentId: null,
        parentTitle: null,
        parentIsBody: true,
      })
    }

    if (belongsToParts) {
      bc.parts.map(p => {
        return parsedData.push({
          ...itemCore,
          key: `${p.id}.${id}`,
          parentId: p.id,
          parentTitle: p.title,
          parentIsBody: false,
        })
      })
    }
  })

  return parsedData
}

const handleComponentReorder = (
  dragId,
  dropId,
  actionType,
  partId,
  moveAbove,
  moveInside,
  moveBelow,
) => {
  // console.log(`Move ${dragId} ${actionType} ${dropId}`)

  const actionTypeValues = ['above', 'below', 'inside']

  if (!actionType || !actionTypeValues.includes(actionType)) {
    console.error(`Hanlde reorder: Invalid action type "${actionType}"`)
    return null
  }

  const variables = {
    variables: {
      input: {
        componentIds: Array.isArray(dragId) ? dragId : [dragId],
        targetId: dropId,
        ...(actionType !== 'inside' && { partId }),
      },
    },
  }

  let mutationToRun

  if (actionType === 'above') mutationToRun = moveAbove
  if (actionType === 'inside') mutationToRun = moveInside
  if (actionType === 'below') mutationToRun = moveBelow

  return mutationToRun(variables).catch(res => {
    console.error(res)

    Notification({
      message: 'Could not update',
      type: 'danger',
      title: 'Error',
    })
  })
}

export { moveSearch, parseMoveSearchData, handleComponentReorder }
