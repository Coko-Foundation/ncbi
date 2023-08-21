/* eslint-disable no-console */
import React, { useState, useEffect } from 'react'

import SearchResultList from '../../ui/Pages/Bookmanager/Search/SearchResultList'
import InfoBox from '../../ui/Pages/Bookmanager/Search/InfoBox'

const searchResultData = {
  data: [
    {
      id: 1,
      divisionId: 2,
      title:
        'National Inpatient Hospital Costs: The Most Expensive Conditions by Payer, 2017',
      versionName: '1',
      metadata: {
        filename: 'file.docx',
      },
    },
    {
      id: 2,
      divisionId: 2,
      title: 'chapter or part',
      versionName: '2',
      metadata: {
        filename: 'file.docx',
      },
    },
    {
      id: 3,
      divisionId: 2,
      title: 'chapter or part',
      versionName: '2',
      metadata: {
        filename: 'file.docx',
      },
    },
    {
      id: 4,
      divisionId: 2,
      title: 'chapter or part',
      versionName: '2',
      metadata: {
        filename: 'file.docx',
      },
    },
    {
      id: 5,
      divisionId: 2,
      title: 'chapter or part',
      versionName: '2',
      metadata: {
        filename: 'file.docx',
      },
    },
    {
      id: 6,
      divisionId: 2,
      title: 'chapter or part',
      versionName: '2',
      metadata: {
        filename: 'file.docx',
      },
    },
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
  const [infoBoxVisible, setInfoBoxVisible] = useState(true)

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
    <div>
      {infoBoxVisible && <InfoBox onClose={() => setInfoBoxVisible(false)} />}
      <SearchResultList
        loading={loading}
        searchResults={searchResults}
        selectedRows={selectedRows}
        setSelectedRows={setSelectedRows}
      />
    </div>
  )
}

export default {
  component: SearchResultList,
  title: 'Search/Search Result List',
}
