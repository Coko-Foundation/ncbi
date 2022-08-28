/* eslint-disable react/prop-types */
import React, { useContext } from 'react'
import { useMutation } from '@apollo/client'
import { Notification } from '../../../components'
import MoveComponents from '../../../components/MoveComponents'
import { SelectContext } from './SelectContext'
import { selectedParentParts, bodyPartsList } from '../bookManagerFunctions'
import PermissionsGate from '../../../common/PermissionsGate'
import query from '../graphql'

const { REPEAT_BOOK_COMPONENT, GET_BOOK, UPDATE_BOOK_COMPONENT_ORDER } = query

export default ({ book }) => {
  const [repeatBookComponent, { loading: loadingRepeat }] = useMutation(
    REPEAT_BOOK_COMPONENT,
  )

  const [updateBookComponentOrder, { loading: updatingOrder }] = useMutation(
    UPDATE_BOOK_COMPONENT_ORDER,
  )

  const { selectedRows = [], setSelectedRows } = useContext(SelectContext)

  const updatePlacement = ({ selectedBookComponents, selectedParts }) => {
    const finalPostObject = {
      bookId: book.id,
      divisionId: bodyDivisionId,
      ids: selectedBookComponents.map(x => x.id),
      index: 0,
      partId: selectedParts.includes(bodyDivisionId) ? null : selectedParts[0],
    }

    return updateBookComponentOrder({
      refetchQueries: [{ query: GET_BOOK, variables: { id: book.id } }],
      variables: finalPostObject,
    })
      .catch(res => {
        console.error(res)

        Notification({
          message: 'Could not update',
          type: 'danger',
          title: 'Error',
        })
      })
      .then(() => {
        setSelectedRows([])
      })
  }

  const repeatChapters = ({ selectedBookComponents, selectedParts }) => {
    const finalPostObject = {
      bookId: book.id,
      componentId: selectedBookComponents[0].id,
      partIds: selectedParts,
    }

    return repeatBookComponent({
      refetchQueries: [{ query: GET_BOOK, variables: { id: book.id } }],
      variables: finalPostObject,
    }).catch(res => {
      console.error(res)

      Notification({
        message: 'Could not update',
        type: 'danger',
        title: 'Error',
      })
    })
  }

  const body = book.divisions.find(div => div.label === 'body')
  const bodyDivisionId = body?.id

  const allowedStatusesToMove = [
    'loading-preview',
    'loading-errors',
    'preview',
    'conversion-errors',
    'publish-failed',
    'published',
  ]

  const isAllowedToMoveOne = (item, bodyDivId) =>
    item.divisionId === bodyDivId && allowedStatusesToMove.includes(item.status)

  const isAllowedToMoveChapters =
    selectedRows.length > 0 &&
    selectedRows.every(x => isAllowedToMoveOne(x, bodyDivisionId))

  const parentParts = selectedParentParts({
    book,
    bookComponentId: selectedRows.length === 1 && selectedRows[0].id,
  })

  const isAllowedToRepeatChapters =
    selectedRows.length === 1 &&
    isAllowedToMoveChapters &&
    parentParts.length > 0

  const partsList = book && bodyPartsList(book)

  return (
    <>
      {book.settings.toc.group_chapters_in_parts && (
        <PermissionsGate scopes={['move-book-to']}>
          <MoveComponents
            bodyId={bodyDivisionId}
            idDisabled={!isAllowedToMoveChapters}
            isLoading={updatingOrder}
            key="move-book-component"
            listOfParts={partsList}
            selectedBookComponents={selectedRows}
            updatePlacement={updatePlacement}
          />
        </PermissionsGate>
      )}
      {book.settings.toc.group_chapters_in_parts && (
        <PermissionsGate scopes={['repeat-book-to']}>
          <MoveComponents
            idDisabled={!isAllowedToRepeatChapters}
            isLoading={loadingRepeat}
            key="repeat-book-component"
            listOfParts={partsList}
            repeatChapters
            selectedBookComponents={selectedRows}
            updatePlacement={repeatChapters}
          />
        </PermissionsGate>
      )}
    </>
  )
}
