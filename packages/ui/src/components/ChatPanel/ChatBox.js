/* eslint-disable no-unused-expressions */
/* eslint-disable react/prop-types */
import React, { useState, useEffect } from 'react'
import { useQuery } from '@apollo/react-hooks'
import _ from 'lodash'
import Modal from 'react-modal'
import {
  Modal as CreateModal,
  // ModalBody,
  Spinner,
  NextPageButton,
} from '../../components'
import {
  Root,
  StyledModal,
  ModalBody,
  IconButton,
  ChatInput,
  ChatItem,
  ContainerRight,
  FeedBackItemsContainer,
} from './'

Modal.setAppElement('#root')

export default ({
  book,
  bookComponents,
  setBookComponentStatus,
  messagesQuery,
  newMessage,
  messagesSubscription,
  CHANNEL_ID,
  currentUser,
  ...props
}) => {
  const [modalIsOpen, setIsOpen] = useState(false)
  // eslint-disable-next-line no-unused-vars
  const { loading, error, data, subscribeToMore, fetchMore } = useQuery(
    messagesQuery,
    {
      variables: {
        channelId: CHANNEL_ID,
      },
    },
  )
  const groupedArray = _.map(
    _.groupBy(data?.messages?.edges, props1 => props1.created.substring(0, 10)),
  )
  _.forEach(groupedArray, item => {
    const newItemDate = {
      created: item[0].created,
      type: 'date',
    }
    item.unshift(newItemDate)
  })
  const finalChatArray = [...new Set([].concat(...groupedArray))]

  const scrollToBottom = () => {
    const main = document.getElementById('messages')
    if (!main || !data || !data.messages || data.messages.length === 0) {
      return
    }
    const { scrollHeight, clientHeight } = main
    main.scrollTop = scrollHeight - clientHeight
  }
  const firstMessage = data?.messages?.edges[0]

  const fetchMoreOptions = {
    updateQuery: (prev, { fetchMoreResult }) => {
      if (!fetchMoreResult) return prev
      return Object.assign({}, prev, {
        messages: {
          ...prev.messages,
          edges: [...fetchMoreResult.messages.edges, ...prev.messages.edges],
          pageInfo: fetchMoreResult.messages.pageInfo,
        },
      })
    },
    variables: {
      before: firstMessage && firstMessage.id,
      channelId: CHANNEL_ID,
    },
  }

  // eslint-disable-next-line no-shadow
  const subscribeToNewMessages = (subscribeToMore, channelId) =>
    subscribeToMore({
      document: messagesSubscription,
      updateQuery: (prev, { subscriptionData }) => {
        if (!subscriptionData.data) return prev
        const { messageCreated } = subscriptionData.data
        const exists = prev.messages.edges.find(
          ({ id }) => id === messageCreated.id,
        )
        if (exists) return prev

        return Object.assign({}, prev, {
          messages: {
            ...prev.messages,
            edges: [...prev.messages.edges, messageCreated],
          },
        })
      },
      variables: { channelId },
    })
  useEffect(() => {
    if (modalIsOpen) {
      scrollToBottom()
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = 'unset'
    }
  }, [modalIsOpen])

  useEffect(() => {
    const unsubscribeToNewMessages = subscribeToNewMessages(
      subscribeToMore,
      CHANNEL_ID,
    )
    return () => {
      unsubscribeToNewMessages()
    }
  })

  return (
    <Root>
      <IconButton
        background="transparent"
        color="#0B65CB"
        dataTestId="show-feedback"
        icon={modalIsOpen ? 'arrow-down' : 'arrow-up'}
        iconPosition="end"
        onClick={e => {
          setIsOpen(!modalIsOpen)
        }}
        outline
        primary
        size="small"
      >
        {modalIsOpen ? 'Hide feedback' : 'Show feedback'}
      </IconButton>
      <StyledModal
        isOpen={modalIsOpen}
        style={{
          overlay: { position: 'static' },
        }}
      >
        <CreateModal width="90%">
          <ModalBody id="messages">
            {loading ? (
              <Spinner />
            ) : (
              <>
                <FeedBackItemsContainer>
                  {data?.messages?.pageInfo.hasPreviousPage && (
                    <NextPageButton
                      automatic={false}
                      fetchMore={() => fetchMore(fetchMoreOptions)}
                      isFetchingMore={false}
                    >
                      Show previous messages
                    </NextPageButton>
                  )}
                  {data?.messages && !data?.messages.edges.length && (
                    <center>
                      <i>
                        No discussion here yet. Start by typing a message below.
                      </i>
                    </center>
                  )}
                  {finalChatArray.map(item =>
                    ChatItem(item, bookComponents && bookComponents[0].teams),
                  )}
                  <ChatInput
                    book={book}
                    bookComponents={bookComponents}
                    currentUser={currentUser}
                    newMessageQuery={newMessage}
                    props={props}
                    setBookComponentStatus={setBookComponentStatus}
                  />
                </FeedBackItemsContainer>
              </>
            )}
            <ContainerRight
              style={{
                marginBottom: '-8px',
              }}
            >
              <IconButton
                background="transparent"
                color="#0B65CB"
                dataTestId="show-feedback"
                icon={modalIsOpen ? 'arrow-down' : 'arrow-up'}
                iconPosition="end"
                onClick={e => {
                  setIsOpen(!modalIsOpen)
                }}
                outline
                primary
                size="small"
              >
                {modalIsOpen ? 'Hide feedback' : 'Show feedback'}
              </IconButton>
            </ContainerRight>
          </ModalBody>
        </CreateModal>
      </StyledModal>
    </Root>
  )
}
