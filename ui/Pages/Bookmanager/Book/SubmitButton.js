import React, { useContext } from 'react'
import { useMutation } from '@apollo/client'
import { Button, FixedLoader, Notification } from '../../../components'
import { disabledSubmit } from '../../../common/statusActions'
import { SelectContext } from './SelectContext'
import query from '../graphql'

const { SUBMIT_BOOK_COMPONENTS } = query

export default () => {
  const [submitComponentsFn, { loading: isSubmitting }] = useMutation(
    SUBMIT_BOOK_COMPONENTS,
  )

  const { selectedRows = [], setSelectedRows } = useContext(SelectContext)

  const selectedRowsCounter = selectedRows.length

  const isDisabledSubmit =
    isSubmitting ||
    (selectedRowsCounter > 0
      ? selectedRows.filter(item => !disabledSubmit(item)).length !==
        selectedRowsCounter
      : true)

  const submitComponents = () => {
    submitComponentsFn({
      variables: {
        bookComponents: selectedRows.map(selected => selected.id),
      },
    }).catch(e => {
      Notification({
        title: 'Error happened while submitting',
        message: e.message,
        type: 'danger',
      })
    })
  }

  if (isSubmitting) return <FixedLoader title="Submitting Files..." />

  return (
    <Button
      data-test-id="submit-book-component"
      disabled={isDisabledSubmit}
      key="submit-book-component"
      loading={isSubmitting}
      onClick={() => {
        submitComponents()
        setSelectedRows([])
      }}
      primary
    >
      Submit
    </Button>
  )
}
