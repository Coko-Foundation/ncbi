/* eslint-disable sort-keys */
/* eslint-disable react/prop-types */
import React, { useContext } from 'react'
import _, { cloneDeep } from 'lodash'
import { ChatBox } from '../../../../components'
import query from '../../graphql'
import CurrentUserContext from '../../../../../app/userContext'

const getbookUsers = teams => {
  let usersList = []

  _.forEach(teams, item => {
    usersList.push(
      ...item.members.map(itm => ({
        ...itm,
        role: item?.role,
        roleId: item?.id,
        roleName: item?.name,
      })),
    )
  })

  usersList = usersList.map(item => {
    const displayName =
      item.user.givenName || item.user.surname
        ? `${item.user.givenName || ''} ${item.user.surname || ''}`
        : item.user.username

    return {
      display: displayName,
      id: item.user.id,
      role: item.role,
      roleId: item.roleId,
      roleName: item.roleName,
    }
  })

  return _.uniqBy(usersList, 'id')
}

const getAllUsers = book => {
  const bookEditors = book && book?.teams?.find(item => item.role === 'editor')

  const bookOrgAdmins =
    book &&
    book.organisation?.teams?.find(item => item.role === 'adminOrganisation')

  const bookUsers = (book?.teams && getbookUsers(book.teams)) || []

  const bookEditorUsers = (bookEditors && getbookUsers([bookEditors])) || []

  const bookOrgAdminUsers =
    (bookOrgAdmins && getbookUsers([bookOrgAdmins])) || []

  return [...bookUsers, ...bookEditorUsers, ...bookOrgAdminUsers]
  // return _.uniqBy(
  //   [...bookUsers, ...bookEditorUsers, ...bookOrgAdminUsers],
  //   'id',
  // )
}

const getAllRoles = book => {
  const bookCompRoles =
    (book.teams &&
      book?.teams?.map(({ id, role, name }) => ({
        display: `${name}s`,
        id,
        name,
        role,
      }))) ||
    []

  const bookEditor =
    book?.teams
      ?.filter(x => x.role === 'editor')
      ?.map(({ id, role, name }) => ({
        display: `${name}s`,
        id,
        name,
        role,
      })) || []

  const orgAdmin =
    book?.organisation?.teams
      .filter(x => x.role === 'adminOrganisation')
      ?.map(({ id, role, name }) => ({
        display: `${name}s`,
        id,
        name,
        role,
      })) || []

  return _.uniqBy([...bookCompRoles, ...bookEditor, ...orgAdmin], 'id')
}

export default ({
  book,
  setbookStatus,
  disabled,
  disableOptions,
  ...props
}) => {
  if (!book) return null

  const CHANNEL_ID =
    book && book?.channels?.find(x => x.topic === 'feedback-channel').id

  const { currentUser } = useContext(CurrentUserContext)

  const usersList = getAllUsers(book) || []
  const rolesList = getAllRoles(book) || []
  const userObj = { currentUser, usersList, rolesList }
  const bookComp = cloneDeep(book)

  return (
    <ChatBox
      channelId={CHANNEL_ID}
      commentsList={query.FEEDBACK_PANEL_MESSAGES}
      commentSubscription={query.MESSAGES_SUBSCRIPTION}
      disabled={disabled}
      disableOptions={disableOptions}
      newComment={query.NEW_MESSAGE}
      refetchQueries={[query.GET_BOOK_COMPONENT]}
      reviewStatus={{
        status: bookComp.status,
        reviewsResponse: bookComp.reviewsResponse || [],
      }}
      showChatOptions={
        book?.settings?.requireApprovalPreview &&
        bookComp.status !== 'published' &&
        bookComp.status !== 'converting' &&
        bookComp.status !== 'newVersion'
      }
      title="review"
      users={cloneDeep(userObj)}
    />
  )
}
