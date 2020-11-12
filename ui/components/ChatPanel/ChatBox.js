/* eslint-disable no-param-reassign */
/* eslint-disable spaced-comment */
/* eslint-disable object-shorthand */
/* eslint-disable no-unused-expressions */
/* eslint-disable react/prop-types */
import React, { useState, useEffect } from 'react'
import { useQuery } from '@apollo/react-hooks'
import styled from 'styled-components'
import _ from 'lodash'
// import Modal from 'react-modal'
import { Modal, Spinner, NextPageButton } from '../../components'
import {
  Root,
  // StyledModal,
  ModalBody,
  IconButton,
  ChatInput,
  ChatItem,
  ContainerRight,
  FeedBackItemsContainer,
} from './'

// Modal.setAppElement('#root')

 

export const StyledModal = styled(Modal)`
  /* > div {
    width: 100%;
    height: 100%;
  } */
  border: 1px solid #eee;
  position: fixed;
  top: 143px;
  right: 0 !important;
  bottom: 0px !important;
  min-width: 35%;
`

export default ({
  channelId,
  commentsList,
  commentSubscription,
  newComment,
  refetchQueries,
  showChatOptions,
  reviewStatus,
  users,
  title,
  hideFiles,
}) => {
  if (users.currentUser)
    users.currentUser.rolesList = users.usersList
      .filter(i => i.id === users.currentUser.id)
      .map(i => ({ role: i.role }))

  const [modalIsOpen, setIsOpen] = useState(false)
  const { loading, data, subscribeToMore, fetchMore } = useQuery(commentsList, {
    fetchPolicy: 'network-only',
    variables: {
      channelId,
    },
  })

  //#region Add group messages by days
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
  //#endregion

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
      channelId: channelId,
    },
  }

  // eslint-disable-next-line no-shadow
  const subscribeToNewMessages = (subscribeToMore, channelId) =>
    subscribeToMore({
      document: commentSubscription,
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
      variables: { channelId: channelId },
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
    subscribeToNewMessages(subscribeToMore, channelId)
  })

  return (
    <Root>
      <IconButton
        background="transparent"
        color="#0B65CB"
        dataTestId="show-feedback"
        icon={modalIsOpen ? 'chevron-down' : 'chevron-up'}
        iconPosition="end"
        onClick={e => {
          setIsOpen(!modalIsOpen)
        }}
        outline
        primary
        size="small"
      >
        {modalIsOpen ? `Hide ${title}` : `Show ${title}`}
      </IconButton>
      {/* <StyledModal
        isOpen={modalIsOpen}
        style={{
          overlay: { position: 'static' },
        }}
      > */}
      <StyledModal
        isOpen={modalIsOpen}
        style={{
          overlay: { position: 'static' },
        }}
        width="90%"
      >
        <ModalBody>
          {loading ? (
            <Spinner />
          ) : (
            <FeedBackItemsContainer id="messages">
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
                  No discussion here yet. Start by typing a message below.
                </center>
              )}
              {finalChatArray.map(item => ChatItem(item, users))}
              <ChatInput
                channelId={channelId}
                hideFiles={hideFiles}
                newComment={newComment}
                refetchQueries={refetchQueries}
                reviewStatus={reviewStatus}
                showChatOptions={showChatOptions}
                users={users}
              />
            </FeedBackItemsContainer>
          )}
          <ContainerRight>
            <IconButton
              background="transparent"
              color="#0B65CB"
              dataTestId="show-feedback"
              icon={modalIsOpen ? 'chevron-down' : 'chevron-up'}
              iconPosition="end"
              onClick={e => {
                setIsOpen(!modalIsOpen)
              }}
              outline
              primary
              size="small"
            >
              {modalIsOpen ? `Hide ${title}` : `Show ${title}`}
            </IconButton>
          </ContainerRight>
        </ModalBody>
      </StyledModal>
      {/* </StyledModal> */}
    </Root>
  )
}
