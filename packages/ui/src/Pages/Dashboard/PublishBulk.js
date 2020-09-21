/* eslint-disable react/prop-types */
import React, { useState } from 'react'
// import { useMutation } from '@apollo/react-hooks'
// import { Menu } from '@pubsweet/ui'
// import { v4 as uuidv4 } from 'uuid'

// import query from './graphql'
import {
  SelectInformation,
  UpdateConfirmation,
  // Dropdown,
  IconButton,
} from '../../components'

export default ({ refetchData, selectedRows = [] }) => {
  const [modalIsOpen, setIsOpen] = useState(false)
  // const [agreement] = useState(false)
  // const [updateOrg] = useMutation(query.UPDATE_ORGANISATION)

  // const options = [
  //   {
  //     title: 'Publish',
  //     value: true,
  //     onClick: e => {
  //       setagreementStatus(true)
  //       setIsOpen(true)
  //     },
  //   },
  //   {
  //     title: 'On hold',
  //     value: false,
  //     onClick: e => {
  //       setagreementStatus(false)
  //       setIsOpen(true)
  //     },
  //   },
  // ]

  return (
    <>
      {/* <Dropdown
        itemsList={options}
        primary
        value={agreement || false}
        direction="up"
      >
        Publish
      </Dropdown> */}
      <IconButton
        onClick={e => {
          setIsOpen(true)
        }}
        primary
      >
        {' '}
        Publish
      </IconButton>

      {selectedRows.length ? (
        <UpdateConfirmation
          confirmAction={() => {
            // updateOrg({
            //   variables: {
            //     input: selectedRows.map(id => ({
            //       agreement,
            //       id,
            //     })),
            //   },
            // }).then(() => {
            //   refetchData(uuidv4())
            // })
            setIsOpen(false)
          }}
          modalIsOpen={modalIsOpen}
          setIsOpen={setIsOpen}
          title="Are you sure you want to publish these? "
        />
      ) : (
        <SelectInformation modalIsOpen={modalIsOpen} setIsOpen={setIsOpen} />
      )}
    </>
  )
}
