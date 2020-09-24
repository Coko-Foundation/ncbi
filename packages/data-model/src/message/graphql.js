/* eslint-disable no-return-await */
const { pubsubManager } = require('pubsweet-server')

const {
  StreamService,
  FileService,
  ReviewService,
  ParseMessage,
  BookComponentStatus,
  FileVersionStatus,
} = require('ncbi-data-services')

const { model: File } = require('../file')

const { getPubsub, asyncIterators } = pubsubManager

// Fires immediately when the message is created
const MESSAGE_CREATED = 'MESSAGE_CREATED'

const { ON_UPLOAD_PROGRESS } = asyncIterators

const Message = require('./message')

const resolvers = {
  Message: {
    async files(message, _, ctx) {
      return (await File.query().whereIn('id', message.files)) || []
    },
  },
  Mutation: {
    createMessage: async (
      _,
      { content, channelId, files = [], type },
      context,
    ) => {
      const pubsub = await getPubsub()

      const dbModels = await Promise.all(
        files.map(async file => {
          const { fileSize } = file
          const { stream, filename } = await file.data

          /* Save File to Database */
          return await StreamService.fileToDatabase(
            { filename, fileSize, stream },
            {
              uploadProgress: percentage => {
                pubsub.publish(`${ON_UPLOAD_PROGRESS}.${context.user}`, {
                  uploadConvertFileProgress: {
                    file: filename,
                    percentage,
                    status: percentage === 100 ? 'uploaded' : 'uploading',
                  },
                })
              },
            },
          )
        }),
      )

      const commentFiles = await Promise.all(
        dbModels.map(async data => await FileService.saveCommentFile(data)),
      )

      const savedMessage = await new Message({
        channelId,
        content,
        files: (commentFiles || []).map(f => f.id),
        type,
        userId: context.user,
      }).save()

      // Parse Mentioned Users from Message
      const parseMessage = new ParseMessage(savedMessage)
      const parsedMessage = await parseMessage.getData()

      // Do Review
      const review = new ReviewService(parsedMessage)
      await review.doReview(context.user)

      if (type !== 'comment' && type !== 'requestChanges') {
        // Change Status
        const bookComponentStatus = await BookComponentStatus.startInstance(
          parsedMessage.channel.bookComponentVersionId,
        )

        await bookComponentStatus.setStatus({ status: type }, context.user)

        const fileVersionStatus = await FileVersionStatus.startInstance(
          parsedMessage.channel.bookComponentVersionId,
        )

        await fileVersionStatus.setStatus({ status: type }, context.user)
      }

      const message = await Message.query()
        .findById(savedMessage.id)
        .eager('user')
      pubsub.publish(`${MESSAGE_CREATED}.${channelId}`, message.id)

      return message
    },
  },
  Query: {
    message: async (_, { messageId }) => {
      Message.find(messageId)
    },
    messages: async (_, { channelId, first = 20, before }) => {
      let messagesQuery = Message.query()
        .where({ channelId })
        .eager('user')
        .limit(first)
        .orderBy('created', 'desc')

      if (before) {
        const firstMessage = await Message.query().findById(before)
        messagesQuery = messagesQuery.where(
          'created',
          '<',
          firstMessage.created,
        )
      }

      const messages = (await messagesQuery).reverse()
      const total = await messagesQuery.resultSize()

      return {
        edges: messages,
        pageInfo: {
          hasPreviousPage: total > first,
          startCursor: messages[0] && messages[0].id,
        },
      }
    },
  },
  Subscription: {
    messageCreated: {
      resolve: async (messageId, _, context) => {
        const message = await Message.query()
          .findById(messageId)
          .eager('user')
        return message
      },
      subscribe: async (_, vars, context) => {
        const pubsub = await getPubsub()
        return pubsub.asyncIterator(`${MESSAGE_CREATED}.${vars.channelId}`)
      },
    },
  },
}

const typeDefs = `
  type Message {
    content: String
    user: User
    id: String
    fileVersionId: ID
    created: DateTime
    updated: DateTime
    files: [File]
    type: String
  }

  type PageInfo {
    startCursor: String
    hasPreviousPage: Boolean
    hasNextPage: Boolean
  }

  type MessagesRelay {
    edges: [Message]
    pageInfo: PageInfo
  }

  extend type Query {
    message(messageId: ID): Message
    messages(channelId: ID, first: Int, after: String, before: String): MessagesRelay
  }

  extend type Mutation {
    createMessage(content: String, type: String, channelId: String, files: [FileUploadInput]): Message
  }

  extend type Subscription {
    messageCreated(channelId: ID): Message
  }
`

module.exports = { resolvers, typeDefs }
