import React from 'react'

import SearchResultRow from '../../ui/Pages/Bookmanager/Search/SearchResultRow'

const dummyRow = {
  id: '1',
  title: 'row title',
  // ... other properties
}

export const Base = () => (
  <SearchResultRow
    row={dummyRow}
    selectedRows={[]}
    setSelectedRows={() => {}}
  />
)

export default {
  component: SearchResultRow,
  title: 'Search/Search Result Row',
}
