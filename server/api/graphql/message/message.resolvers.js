/* eslint-disable no-return-await */
const { pubsubManager } = require('pubsweet-server')

const { File, Channel, BookComponent } = require('@pubsweet/models')

const {
  StreamService,
  FileService,
  ReviewService,
  ParseMessage,
  BookComponentStatus,
} = require('../../../services')

const { getPubsub, asyncIterators } = pubsubManager

// Fires immediately when the message is created
const MESSAGE_CREATED = 'MESSAGE_CREATED'

const { ON_UPLOAD_PROGRESS } = asyncIterators

const Message = require('../../../models/message/message')
const notify = require('../../../services/notify')

const resolvers = {
  Message: {
    files(message, _, ctx) {
      return File.query().whereIn('id', message.files) || []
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

      const { bookComponentVersionId } = await Channel.query().findOne({
        id: channelId,
      })

      const bookComponent = await BookComponent.query().findOne({
        bookComponentVersionId,
      })

      await Promise.all(
        commentFiles.map(
          async savedFile =>
            await BookComponent.relatedQuery('files')
              .for(bookComponent)
              .insert({
                bookComponentVersionId: null,
                category: 'review',
                fileId: savedFile.id,
                parentId: null,
                ownerId: context.user,
                versionName: '1',
              }),
        ),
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

      notify('mention', {
        bookComponentTitle: bookComponent.title,
        mentionedIds: parseMessage.mentionsIds,
        userId: context.user,
      })

      // Do Review
      const review = new ReviewService(parsedMessage)
      await review.doReview(context.user)

      let updatedBookComponent

      if (type !== 'comment' && type !== 'requestChanges') {
        // Change Status
        const bookComponentStatus = await BookComponentStatus.startInstance(
          parsedMessage.channel.bookComponentVersionId,
        )

        updatedBookComponent = await bookComponentStatus.setStatus(
          { status: type },
          context.user,
        )
      }

      if (type === 'in-review') {
        notify('reviewRequested', {
          bookComponentId: bookComponent.id,
          bookComponentTitle: bookComponent.title,
          userId: context.user,
        })
      }

      if (type === 'requestChanges') {
        notify('changesRequested', {
          bookComponentId: bookComponent.id,
          bookComponentTitle: bookComponent.title,
          userId: context.user,
        })
      }

      if (type === 'approve') {
        const isFinalApproval =
          updatedBookComponent && updatedBookComponent.status === 'approve'

        notify('reviewApproval', {
          bookComponentId: bookComponent.id,
          bookComponentTitle: bookComponent.title,
          userId: context.user,
          final: isFinalApproval,
        })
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
        const message = await Message.query().findById(messageId).eager('user')
        return message
      },
      subscribe: async (_, vars, context) => {
        const pubsub = await getPubsub()
        return pubsub.asyncIterator(`${MESSAGE_CREATED}.${vars.channelId}`)
      },
    },
  },
}

module.exports = resolvers
