/* eslint-disable react/prop-types */
import React, { useState } from 'react'
// import { useMutation } from '@apollo/client'
// import { v4 as uuidv4 } from 'uuid'
// import query from './graphql'
import {
  SelectInformation,
  UpdateConfirmation,
  // Dropdown,
  IconButton,
} from '../../../components'

export default ({ refetchData, selectedRows = [] }) => {
  const [modalIsOpen, setIsOpen] = useState(false)
  // const [agreement, setAgreementStatus] = useState(false)
  // const [updateOrg] = useMutation(query.UPDATE_ORGANISATION)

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
        data-test-id="publish-bulk"
        onClick={e => {
          // setAgreementStatus(true)
          // setIsOpen(true)
        }}
        primary
      >
        {' '}
        Publish
      </IconButton>

      {selectedRows.length ? (
        <UpdateConfirmation
          // confirmAction={() => {
          //   updateOrg({
          //     variables: {
          //       input: selectedRows.map(id => ({
          //         agreement,
          //         id,
          //       })),
          //     },
          //   }).then(() => {
          //     refetchData(uuidv4())
          //   })
          //   setIsOpen(false)
          // }}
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
