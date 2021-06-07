const { Errors } = require('@pubsweet/models')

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

  return errors
}

module.exports = {
  Query: {
    getErrors,
  },
}
