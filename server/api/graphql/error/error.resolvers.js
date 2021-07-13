const { Errors, NcbiNotificationMessage } = require('@pubsweet/models')

const getErrors = async (_, { bookComponentId, showHistory }, ctx) => {
  const errorWhere = showHistory
    ? { bookComponentId }
    : { bookComponentId, showHistory: false }

  const errors = await Errors.query().where(errorWhere).orderBy('created')

  const jobs = await NcbiNotificationMessage.query().where({ bookComponentId })

  const groupedErrors = jobs
    .map(job => {
      // eslint-disable-next-line no-param-reassign
      job.errors = errors.every(err => err.severity === null)
        ? []
        : errors.filter(err => err.jobId === job.jobId)

      if (job.data.notices.length > 0) return job
      return null
    })
    .filter(jb => !!jb)

  return groupedErrors
}

module.exports = {
  JobReportError: {
    async sessionId(job) {
      if (!job.data.url) return ''
      const url = new URL(job.data.url)
      return url.searchParams.get('sessid')
    },
    async jobType(job) {
      return null
    },
    async url(job) {
      return job.data.url
    },
    async updated(job) {
      return job.updated
    },
    async status(job) {
      return job.data.status
    },
  },
  Query: {
    getErrors,
  },
}
