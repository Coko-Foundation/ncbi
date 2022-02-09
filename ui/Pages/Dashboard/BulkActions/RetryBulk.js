/* eslint-disable react/prop-types */
import React, { useEffect, useState } from 'react'
import { useMutation } from '@apollo/client'

// import styled from 'styled-components'
// import { th } from '@pubsweet/ui-toolkit'

import query from '../../Bookmanager/graphql'
import { Button } from '../../../components'

export default ({ selectedRows, status, queryFn, variables, loadedData }) => {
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

  useEffect(() => {
    let disableBoolean = false

    selectedRows.forEach(id => {
      if (!disableBoolean) {
        const found = loadedData.find(ld => ld.id === id)

        disableBoolean = found?.notification?.proccessed === false
      }
    })

    setDisable(disableBoolean)
  }, [selectedRows.length])

  return (
    <Button
      disabled={disable}
      onClick={e => {
        setDisable(true)
        e.stopPropagation()

        retry({
          variables: {
            bcmsid:
              selectedRows.map(id => {
                const rw = loadedData.find(ld => ld.id === id)
                return rw.alias
              }) || [],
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
          ).then(() => window.location.reload(false))
        }
      }}
    >
      Retry Action
    </Button>
  )
}
