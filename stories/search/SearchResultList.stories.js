/* eslint-disable no-console */
import React, { useState, useEffect } from 'react'
import faker from 'faker'
import SearchResultList from '../../ui/Pages/Bookmanager/Search/SearchResultList'

const range = n => Array.from({ length: n }, (_, i) => i)

const createData = (n, callback) => range(n).map(callback)

const data = createData(10, () => ({
  id: faker.random.uuid(),
  divisionId: faker.random.uuid(),
  title: faker.lorem.sentence(),
  versionName: faker.random.number(10).toString(),
  metadata: {
    filename: faker.system.fileName(),
  },
  updated: faker.date.past(),
  componentType: faker.random.arrayElement(['part', 'component']),
}))

const mockSearchCall = () =>
  new Promise((resolve, reject) => {
    setTimeout(() => {
      resolve({ data })
    }, 1000)
  })

export const Base = () => {
  const [selectedRows, setSelectedRows] = useState([])
  const [searchResults, setSearchResults] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    console.log('Selected rows changed: ', selectedRows)
  }, [selectedRows])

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
