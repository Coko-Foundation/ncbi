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

const parseMoveSearchData = data => {
  const parsedData = []

  data.searchBookComponents.results.forEach(bc => {
    const { id, title, componentType, isDuplicate, parts, division } = bc
    const belongsToParts = parts.length > 0

    const isInDivision = division.bookComponents.results
      .map(r => r.id)
      .includes(bc.id)

    const itemCore = {
      id,
      title,
      componentType,
      isDuplicate,
    }

    if (isInDivision) {
      parsedData.push({
        ...itemCore,
        parentId: null,
        parentTitle: null,
        parentIsBody: true,
      })
    }

    if (belongsToParts) {
      bc.parts.map(p => {
        return parsedData.push({
          ...itemCore,
          parentId: p.id,
          parentTitle: p.title,
          parentIsBody: false,
        })
      })
    }
  })

  return parsedData
}

export { moveSearch, parseMoveSearchData }
