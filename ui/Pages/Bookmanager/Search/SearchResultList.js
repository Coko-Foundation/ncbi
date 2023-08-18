import React, { useState, useEffect } from 'react'
import SearchResultRow from './SearchResultRow'

const searchResultData = {
  data: [{ id: 1 }, { id: 2 }, { id: 3 }, { id: 4 }, { id: 5 }, { id: 6 }],
}

const mockSearchCall = () =>
  new Promise((resolve, reject) => {
    setTimeout(() => {
      resolve(searchResultData)
    }, 1000)
  })

const SearchResultList = props => {
  const [searchResults, setSearchResults] = useState()
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchSearchResults = () => {
      mockSearchCall().then(res => {
        setSearchResults(res.data)
        setLoading(false)
      })
    }

    fetchSearchResults()
  }, [])

  return loading ? (
    <div>Loading...</div>
  ) : (
    searchResults.map(result => <SearchResultRow key={result.id} {...result} />)
  )
}

export default SearchResultList
