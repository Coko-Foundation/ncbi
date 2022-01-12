/* eslint-disable react/prop-types */
import React from 'react'
import { useMutation } from '@apollo/client'

// import styled from 'styled-components'
// import { th } from '@pubsweet/ui-toolkit'

import query from '../../Bookmanager/graphql'
import { Button } from '../../../components'

export default ({ selectedRows, status }) => {
  const [submitComponentsFn] = useMutation(query.SUBMIT_BOOK_COMPONENTS)

  const [reconvertBookComponent] = useMutation(query.RECONVERT_FILE)

  const [publishBookComponent] = useMutation(query.BOOK_COMPONENT_PUBLISH)

  const [retry] = useMutation(query.RETRY)

  return (
    <Button
      onClick={e => {
        e.stopPropagation()

        retry({
          variables: {
            bookComponents: selectedRows,
          },
        })

        if (status === 'converting') {
          submitComponentsFn({
            variables: {
              bookComponents: selectedRows,
            },
          })
        } else if (status === 'loading-preview') {
          reconvertBookComponent({
            variables: {
              ids: selectedRows,
            },
          })
        } else if (status === 'publishing') {
          publishBookComponent({
            variables: {
              bookComponent: selectedRows,
            },
          })
        }
      }}
    >
      Retry Action
    </Button>
  )
}
