/* eslint-disable react/prop-types */
import React, { useContext } from 'react'
import { useMutation } from '@apollo/client'
import { Button, FixedLoader } from '../../../components'
import { disableReloadPreview } from '../../../common/statusActions'
import { SelectContext } from './SelectContext'
import query from '../graphql'

const { RECONVERT_FILE, GET_BOOK } = query

export default ({ bookId }) => {
  const [reconvertBookComponent, { loading: reconvertingBc }] = useMutation(
    RECONVERT_FILE,
  )

  const { selectedRows = [] } = useContext(SelectContext)

  const selectedRowsCounter = selectedRows.length

  const disableReloadPreviewBtn =
    reconvertingBc ||
    (selectedRowsCounter > 0
      ? selectedRows.filter(item => !disableReloadPreview(item)).length !==
        selectedRowsCounter
      : true)

  const handleReloadPreview = () => {
    reconvertBookComponent({
      refetchQueries: [{ query: GET_BOOK, variables: { id: bookId } }],
      variables: {
        ids: selectedRows.map(selected => selected.id),
      },
    })
  }

  if (reconvertingBc) return <FixedLoader title="Reloading preview..." />

  return (
    <Button
      data-test-id="reload-preview-book-components"
      disabled={disableReloadPreviewBtn}
      key="reload-preview-book-components"
      loading={reconvertingBc}
      onClick={handleReloadPreview}
      primary
    >
      Reload preview
    </Button>
  )
}
