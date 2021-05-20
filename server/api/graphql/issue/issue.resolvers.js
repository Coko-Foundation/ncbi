/* eslint-disable no-return-await */
const { pubsubManager } = require('pubsweet-server')

const { File, Comment, User } = require('@pubsweet/models')

const {
  StreamService,
  FileService,
  SearchService,
} = require('../../../services')

const { getPubsub, asyncIterators } = pubsubManager

const { ON_UPLOAD_PROGRESS } = asyncIterators

const Issue = require('../../../models/issue/issue')

const resolvers = {
  Issue: {
    files(issue, _, ctx) {
      return File.query().whereIn('id', issue.files) || []
    },
    comments(issue, _, ctx) {
      return (
        Comment.query().whereIn('issue_id', issue.id).orderBy('created') || []
      )
    },
    async user(issue, _, ctx) {
      return (await User.findById(issue.userId)) || {}
    },
  },
  Mutation: {
    updateIssue: async (_, { id, status }, context) => {
      await Issue.query().patch({ status }).whereIn('id', id)
      return await Issue.query().whereIn('id', id)
    },
    createIssue: async (
      _,
      { title, content, status = 'open', bookComponentId, files = [] },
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

      const uploadedFiles = await Promise.all(
        dbModels.map(async data => await FileService.saveIsssueFile(data)),
      )

      const savedIssue = await new Issue({
        title,
        content,
        bookComponentId,
        status,
        files: (uploadedFiles || []).map(f => f.id),

        userId: context.user,
      }).save()

      const issue = await Issue.query().findById(savedIssue.id)

      return issue
    },
  },
  Query: {
    getIssuesDatatable: async (_, args, ctx) => {
      // eslint-disable-next-line no-unused-vars
      const { input } = args

      const searchedissues = new SearchService(Issue, {
        ...input,
        filter: args.input.search.criteria,
      })

      const results = await searchedissues.search()

      return {
        metadata: searchedissues.metadata,
        results,
      }
    },
  },
}

module.exports = resolvers
