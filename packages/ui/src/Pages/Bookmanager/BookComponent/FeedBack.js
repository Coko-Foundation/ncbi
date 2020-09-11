/* eslint-disable react/prop-types */
import React, { useContext } from 'react'
import { ChatBox } from '../../../components'
import query from '../graphql'
import CurrentUserContext from '../../../../../client/app/userContext'

export default ({ book, bookComponents, setBookComponentStatus, ...props }) => {
  const CHANNEL_ID = bookComponents && bookComponents[0].channels[0].id
  const { currentUser } = useContext(CurrentUserContext)
  return (
    <ChatBox
      book={book}
      bookComponents={bookComponents}
      CHANNEL_ID={CHANNEL_ID}
      currentUser={currentUser}
      GET_BOOK_COMPONENT={query.GET_BOOK_COMPONENT}
      messagesQuery={query.FEEDBACK_PANEL_MESSAGES}
      messagesSubscription={query.MESSAGES_SUBSCRIPTION}
      newMessage={query.NEW_MESSAGE}
      setBookComponentStatus={setBookComponentStatus}
    />
  )
}
