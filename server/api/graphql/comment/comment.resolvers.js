/* eslint-disable no-return-await */
const { pubsubManager } = require('pubsweet-server')

const { File } = require('@pubsweet/models')

const { StreamService, FileService } = require('../../../services')

const { getPubsub, asyncIterators } = pubsubManager

// Fires immediately when the comment is created
const COMMENT_CREATED = 'COMMENT_CREATED'

const { ON_UPLOAD_PROGRESS } = asyncIterators

const Comment = require('../../../models/comment/comment')

const resolvers = {
  Comment: {
    files(comment, _, ctx) {
      return File.query().whereIn('id', comment.files) || []
    },
  },
  Mutation: {
    createComment: async (
      _,
      { issueId, content, type, files = [] },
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

      const savedComment = await new Comment({
        issueId,
        content,
        files: (commentFiles || []).map(f => f.id),
        userId: context.user,
        type,
      }).save()

      const comment = await Comment.query()
        .findById(savedComment.id)
        .eager('user')

      pubsub.publish(`${COMMENT_CREATED}.${issueId}`, savedComment.id)

      return comment
    },
  },
  Query: {
    getComment: async (_, { commentId }) => {
      Comment.find(commentId)
    },
    getComments: async (_, { issueId }) => {
      const comments = await Comment.query()
        .where('issueId', issueId)
        .eager('user')
        .orderBy('created', 'asc')

      return comments
    },
  },
  Subscription: {
    commentCreated: {
      resolve: async (commentId, _, context) => {
        const comment = await Comment.query().findById(commentId)
        return comment
      },
      subscribe: async (_, vars, context) => {
        const pubsub = await getPubsub()
        return pubsub.asyncIterator(`${COMMENT_CREATED}.${vars.issueId}`)
      },
    },
  },
}

module.exports = resolvers
