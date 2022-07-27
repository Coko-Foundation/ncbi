/* eslint-disable react/prop-types */
import React, { useContext } from 'react'
import { cloneDeep } from 'lodash'
import { ChatBox } from '../../../components'
import query from '../graphql'
import CurrentUserContext from '../../../../app/userContext'
import { getAllRoles, getAllUsers } from '../../../common/utils'

import { onClickFileDownload } from '../../../common/utilsConfig'

export default ({ book, bookComponent }) => {
  if (!book) return null
  const bookComp = cloneDeep(bookComponent)

  const CHANNEL_ID =
    bookComp && bookComp?.channels.find(x => x.topic === 'error-channel')?.id

  const { currentUser } = useContext(CurrentUserContext)
  const usersList = getAllUsers(book, bookComp) || []
  const rolesList = getAllRoles(book, bookComp) || []
  const userObj = { currentUser, usersList, rolesList }

  const refetchQueries = [
    {
      query: query.GET_BOOK_COMPONENT,
      variables: { id: bookComponent.id },
      skip: !bookComponent.id,
    },
    {
      query: query.GET_BOOK_USERS,
      variables: {
        id: book.id,
        input: {
          skip: 0,
          sort: { direction: 'asc', field: ['username'] },
          take: 10,
        },
      },
      skip: !book.id,
    },
  ]

  return (
    <ChatBox
      channelId={CHANNEL_ID}
      commentsList={query.FEEDBACK_PANEL_MESSAGES}
      commentSubscription={query.MESSAGES_SUBSCRIPTION}
      hideFiles
      newComment={query.NEW_MESSAGE}
      onClickFileDownload={onClickFileDownload}
      refetchQueries={refetchQueries}
      reviewStatus={{
        status: book.status || bookComponent.status,
        reviewsResponse:
          book.reviewsResponse || bookComponent.reviewsResponse || [],
      }}
      showChatOptions={false}
      title="Help"
      users={cloneDeep(userObj)}
    />
  )
}
