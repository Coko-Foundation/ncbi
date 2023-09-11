/* eslint-disable no-console */

import React, { useState } from 'react'
import MoveComponents from '../../ui/components/MoveComponents'

const idDisabled = false
const isLoading = false

const [searching, setSearching] = useState(false)
const [components, setComponents] = useState([])

const submitFn = values => console.log(values)

const handleSearch = val => {
  console.log('searching', val)
  setSearching(true)

  setComponents(listOfParts)

  setTimeout(() => {
    setSearching(false)
  }, 2000)
}

const selectedBookComponents = [{ id: 1, title: '  Book Title 1' }]

const listOfParts = [
  { id: 1, title: '  Part title level 1', parts: [], componentType: 'part' },
  {
    id: 2,
    title: '  Part <b> title level,</b>  2',
    parts: [
      { id: 3, title: '  Part  title level 2.1', componentType: 'part' },
      { id: 4, title: '  Part  title level 2.2', componentType: 'part' },
      { id: 5, title: '  Part  title level 2.3', componentType: 'part' },
    ],
    componentType: 'part',
  },
  { id: 6, title: '  Part  title level 3', parts: [], componentType: 'part' },
  {
    id: 7,
    title: '  Part title level  4',
    parts: [
      { id: 8, title: '  Part title level  4.1' },
      { id: 9, title: '  Part title level  4.2' },
    ],
    componentType: 'part',
  },
  { id: 10, title: 'Chapter Title A' },
  { id: 11, title: 'Chapter Title B' },
  { id: 12, title: 'Chapter Title c' },
]

export const Move = () => (
  <MoveComponents
    bodyid="1"
    idDisabled={idDisabled}
    isLoading={isLoading}
    listOfParts={components}
    loadingParts={searching}
    onMoveAbove={submitFn}
    onMoveBelow={submitFn}
    onMoveInsidePart={submitFn}
    onSearch={handleSearch}
    selectedBookComponents={selectedBookComponents}
    updatePlacement={submitFn}
  />
)
export const Repeat = () => (
  <MoveComponents
    idDisabled={idDisabled}
    isLoading={isLoading}
    listOfParts={listOfParts}
    repeatChapters
    selectedBookComponents={selectedBookComponents}
    updatePlacement={submitFn}
  />
)

export default {
  component: MoveComponents,
  title: 'Move Book Components/Change placement',
}
