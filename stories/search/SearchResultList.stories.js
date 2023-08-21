import React, { useState, useEffect } from 'react'

import SearchResultList from '../../ui/Pages/Bookmanager/Search/SearchResultList'

const searchResultData = {
  data: [
    { id: 1, divisionId: 2, title: 'chapter or part' },
    { id: 2, divisionId: 2, title: 'chapter or part' },
    { id: 3, divisionId: 2, title: 'chapter or part' },
    { id: 4, divisionId: 2, title: 'chapter or part' },
    { id: 5, divisionId: 2, title: 'chapter or part' },
    { id: 6, divisionId: 2, title: 'chapter or part' },
  ],
}

const mockSearchCall = () =>
  new Promise((resolve, reject) => {
    setTimeout(() => {
      resolve(searchResultData)
    }, 1000)
  })

export const Base = () => {
  const [selectedRows, setSelectedRows] = useState([])
  const [searchResults, setSearchResults] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchSearchResults = () => {
      mockSearchCall().then(res => {
        const searchResultsWithStrings = res.data.map(item => ({
          ...item,
          id: item.id.toString(), // Convert the ID to a string
        }))

        setSearchResults(searchResultsWithStrings)
        setLoading(false)
      })
    }

    fetchSearchResults()
  }, [])

  return (
    <SearchResultList
      loading={loading}
      searchResults={searchResults}
      selectedRows={selectedRows}
      setSelectedRows={setSelectedRows}
    />
  )
}

export default {
  component: SearchResultList,
  title: 'Search/Search Result List',
}
