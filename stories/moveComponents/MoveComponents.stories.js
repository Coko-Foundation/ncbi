// /* eslint-disable no-console */

// import React from 'react'
// import MoveComponents from '../../ui/components/MoveComponents'

// const submitFn = values => console.log(values)

// const selectedBookComponents = [{ id: 1, title: '  Book Title 1' }]

// const listOfParts = [
//   { id: 1, title: '  Part title level 1', parts: [] },
//   {
//     id: 2,
//     title: '  Part <b> title level,</b>  2',
//     parts: [
//       { id: 3, title: '  Part  title level 2.1' },
//       { id: 4, title: '  Part  title level 2.2' },
//       { id: 5, title: '  Part  title level 2.3' },
//     ],
//   },
//   { id: 6, title: '  Part  title level 3', parts: [] },
//   {
//     id: 7,
//     title: '  Part title level  4',
//     parts: [
//       { id: 8, title: '  Part title level  4.1' },
//       { id: 9, title: '  Part title level  4.2' },
//     ],
//   },
// ]

// const idDisabled = false
// const isLoading = false

// export const Move = () => (
//   <MoveComponents
//     bodyid="1"
//     idDisabled={idDisabled}
//     isLoading={isLoading}
//     listOfParts={listOfParts}
//     selectedBookComponents={selectedBookComponents}
//     updatePlacement={submitFn}
//   />
// )
// export const Repeat = () => (
//   <MoveComponents
//     idDisabled={idDisabled}
//     isLoading={isLoading}
//     listOfParts={listOfParts}
//     repeatChapters
//     selectedBookComponents={selectedBookComponents}
//     updatePlacement={submitFn}
//   />
// )

// export default {
//   component: MoveComponents,
//   title: 'Move Book Components/Change placement',
// }
