/* eslint-disable react/prop-types */
import React, { useState, useContext } from 'react'
import { useMutation } from '@apollo/client'
import { SelectContext } from './SelectContext'
import { Button, FixedLoader, Notification } from '../../../components'
import { disablePublish } from '../../../common/statusActions'
import { canPublishMultiple } from '../../../common/userRights'
import { ConfirmPublishing, ConfirmReviewPublish } from '../BookComponent'
import PermissionsGate from '../../../common/PermissionsGate'
import CurrentUserContext from '../../../../app/userContext'
import query from '../graphql'

const { BOOK_COMPONENT_PUBLISH, GET_BOOK } = query

export default ({ book, organizationId }) => {
  const [confirmIsOpen, setConfirmIsOpen] = useState(false)
  const [reviewConfirmIsOpen, setReviewConfirmIsOpen] = useState(false)
  const { currentUser } = useContext(CurrentUserContext)

  const [publishBookComponent, { loading: publishing }] = useMutation(
    BOOK_COMPONENT_PUBLISH,
  )

  const { selectedRows = [], setSelectedRows } = useContext(SelectContext)

  const disablePublishBtn =
    selectedRows.length > 0 &&
    selectedRows.filter(x =>
      disablePublish({
        url: x.metadata.url,
        status: x.status,
        sourceFiles: x.sourceFiles,
        convertedFile: x.convertedFile,
      }),
    ).length > 0

  const getReviewData = () => {
    const userRoles = book?.teams.filter(item => item.role === 'previewer')

    const users = userRoles[0]?.members.filter(
      user => user.status === 'enabled',
    )

    const bookPreviewers = users?.map(function getUser(item) {
      return {
        id: item.user.id,
        name: `${item.user.givenName} ${item.user.surname}`,
      }
    })

    const reviewData = selectedRows.map(component => {
      const userRolesComp = component.teams.filter(
        item => item.role === 'previewer',
      )

      const usersComp = userRolesComp[0]?.members.filter(
        user => user.status === 'enabled',
      )

      const bookCompPreviewers = usersComp?.map(function getUser(item) {
        return {
          id: item.user.id,
          name: `${item.user.givenName} ${item.user.surname}`,
        }
      })

      if (component.status === 'preview') {
        return {
          id: component.id,
          title: component.title,
          approved: 'No review requested',
          revise: '',
          pending: '',
        }
      }

      const approved = component.reviewsResponse.filter(
        item => item.decision === 'approve',
      )

      const revised = component.reviewsResponse.filter(
        item => item.decision === 'requestChanges',
      )

      const pending = component.reviewsResponse.filter(
        item => item.decision === null,
      )

      const allPreviewers = [
        ...(bookCompPreviewers || []),
        ...(bookPreviewers || []),
      ]

      const approvedUsers = getUserList(approved, allPreviewers)
      const pendingUsers = getUserList(pending, allPreviewers)
      const revisedUsers = getUserList(revised, allPreviewers)

      return {
        id: component.id,
        title: component.title,
        approved: approvedUsers,
        revise: revisedUsers,
        pending: pendingUsers,
      }
    })

    return reviewData
  }

  const getUserList = (users, previewers) => {
    let userList = ''

    for (let i = 0; i < users.length; i += 1) {
      const name = previewers.find(x => x.id === users[i].userId)?.name || ''

      if (users.length > 1 && i < users.length - 1) {
        userList += `${name}, `
      } else {
        userList += `${name} `
      }
    }

    return userList
  }

  const publishBookcompFn = selectedBookComponents => {
    return publishBookComponent({
      refetchQueries: [{ query: GET_BOOK, variables: { id: book.bookId } }],
      variables: {
        bookComponent: selectedBookComponents
          .filter(sel => sel.checked)
          .map(item => item.id),
      },
    })
      .then(() => {
        setConfirmIsOpen(false)
        setReviewConfirmIsOpen(false)
        setSelectedRows([])
      })
      .catch(e => {
        Notification({
          type: 'danger',
          message: e.message || "Can't publish",
          title: 'Error',
        })
      })
  }

  const canPublishBc =
    canPublishMultiple({
      currentUser,
      organizationId,
      bookId: book?.id,
      bookComponentId: selectedRows.map(x => x.id),
    }) && book?.settings.approvalOrgAdminEditor

  if (publishing) return <FixedLoader title="Publishing in progress..." />

  return (
    canPublishBc && (
      <PermissionsGate scopes={['publish-book-component']}>
        <Button
          dataTestId="book-comp-publish"
          disabled={
            selectedRows.length === 0 || publishing || disablePublishBtn
          }
          loading={publishing}
          onClick={() => {
            book.settings.approvalPreviewer
              ? setReviewConfirmIsOpen(true)
              : setConfirmIsOpen(true)
          }}
          status="primary"
        >
          {publishing ? 'Publishing...' : 'Publish'}
        </Button>
        <ConfirmReviewPublish
          data={getReviewData() || []}
          hasTitle
          modalIsOpen={reviewConfirmIsOpen}
          publishBookComponent={publishBookcompFn}
          publishing={publishing}
          setIsOpen={setReviewConfirmIsOpen}
        />
        <ConfirmPublishing
          bookComponents={selectedRows}
          modalIsOpen={confirmIsOpen}
          publishBookComponent={publishBookcompFn}
          publishing={publishing}
          setIsOpen={setConfirmIsOpen}
        />
      </PermissionsGate>
    )
  )
}
