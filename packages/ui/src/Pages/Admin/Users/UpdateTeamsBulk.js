/* eslint-disable sort-keys */
/* eslint-disable react/prop-types */
import React, { useState } from 'react'
import { useMutation } from '@apollo/react-hooks'
import { v4 as uuidv4 } from 'uuid'
import styled from 'styled-components'
import query from '../graphql'

import {
  SelectInformation,
  UpdateConfirmation,
  Dropdown as uiDropdown,
} from '../../../components'

const Dropdown = styled(uiDropdown)`
  background: white;
`

export default ({ refetchData, selectedRows = [], teams }) => {
  const [modalIsOpen, setIsOpen] = useState(false)
  const [agreement, setagreementStatus] = useState(false)
  const [updateOrg] = useMutation(query.UPDATE_ORGANISATION)

  console.log(teams)

  const options = [
    {
      title: 'Accept',
      value: true,
      onClick: e => {
        setagreementStatus(true)
        setIsOpen(true)
      },
    },
    {
      title: 'Reject',
      value: false,
      onClick: e => {
        setagreementStatus(false)
        setIsOpen(true)
      },
    },
  ]
  return (
    <>
      <Dropdown itemsList={options} direction="up">
        Acccept User
      </Dropdown>

      {selectedRows.length ? (
        <UpdateConfirmation
          confirmAction={() => {
            updateOrg({
              variables: {
                input: selectedRows.map(id => ({
                  agreement,
                  id,
                })),
              },
            }).then(() => {
              setIsOpen(false)
              refetchData(uuidv4())
            })
          }}
          modalIsOpen={modalIsOpen}
          setIsOpen={setIsOpen}
          title="Are you sure you want to update these users? "
        />
      ) : (
        <SelectInformation modalIsOpen={modalIsOpen} setIsOpen={setIsOpen} />
      )}
    </>
  )
}
