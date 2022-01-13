/* eslint-disable react/prop-types */
import React, { useState } from 'react'
import { useMutation } from '@apollo/client'

// import styled from 'styled-components'
// import { th } from '@pubsweet/ui-toolkit'

import query from '../../Bookmanager/graphql'
import { Button } from '../../../components'

export default ({ selectedRows, status, queryFn, variables }) => {
  const refetchQueries = [
    {
      query: queryFn,
      variables,
    },
  ]

  const [submitComponentsFn] = useMutation(query.SUBMIT_BOOK_COMPONENTS, {
    refetchQueries,
  })

  const [reconvertBookComponent] = useMutation(query.RECONVERT_FILE, {
    refetchQueries,
  })

  const [publishBookComponent] = useMutation(query.BOOK_COMPONENT_PUBLISH, {
    refetchQueries,
  })

  const [retry] = useMutation(query.RETRY)

  const [disable, setDisable] = useState(false)

  return (
    <Button
      disabled={disable}
      onClick={e => {
        setDisable(true)
        e.stopPropagation()

        retry({
          variables: {
            bookComponents: selectedRows,
          },
        })

        if (status === 'converting') {
          submitComponentsFn(
            {
              variables: {
                bookComponents: selectedRows,
              },
            },
            {
              refetchQueries,
            },
          ).then(() => setDisable(false))
        } else if (status === 'loading-preview') {
          reconvertBookComponent(
            {
              variables: {
                ids: selectedRows,
              },
            },
            {
              refetchQueries,
            },
          ).then(() => setDisable(false))
        } else if (status === 'publishing') {
          publishBookComponent(
            {
              variables: {
                bookComponent: selectedRows,
              },
            },
            {
              refetchQueries,
            },
          ).then(() => setDisable(false))
        }

        // window.location.reload(false)
      }}
    >
      Retry Action
    </Button>
  )
}
