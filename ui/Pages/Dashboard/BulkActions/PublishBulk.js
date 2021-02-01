/* eslint-disable react/prop-types */
import React, { useState } from 'react'
import {
  SelectInformation,
  UpdateConfirmation,
  Button,
} from '../../../components'

export default ({ refetchData, selectedRows = [] }) => {
  const [modalIsOpen, setIsOpen] = useState(false)
  // const [agreement, setAgreementStatus] = useState(false)
  // const [updateOrg] = useMutation(query.UPDATE_ORGANISATION)

  return (
    <>
      <Button
        data-test-id="publish-bulk"
        onClick={() => setIsOpen(true)}
        status="primary"
      >
        Publish
      </Button>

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
