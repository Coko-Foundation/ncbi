const { Errors, NcbiNotificationMessage } = require('@pubsweet/models')

const getErrors = async (_, { bookComponentId, showHistory }, ctx) => {
  let errors = []

  if (!showHistory) {
    if (bookComponentId) {
      const { jobId } = await Errors.query()
        .findOne({ bookComponentId })
        .orderBy('created', 'desc')

      errors = await Errors.query().where({ jobId }).orderBy('created')
    }
  } else {
    errors = await Errors.query().where({ bookComponentId }).orderBy('created')
  }

  const jobs = await NcbiNotificationMessage.query().whereIn(
    'jobId',
    errors.map(err => err.jobId),
  )

  const groupedErrors = jobs.map(job => {
    // eslint-disable-next-line no-param-reassign
    job.errors = errors.every(err => err.severity === null)
      ? []
      : errors.filter(err => err.jobId === job.jobId)

    return job
  })

  return groupedErrors
}

module.exports = {
  JobReportError: {
    async sessionId(job) {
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
