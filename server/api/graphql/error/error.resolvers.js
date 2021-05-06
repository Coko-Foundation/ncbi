const { BookComponentVersion, Errors } = require('@pubsweet/models')

const getErrors = async (_, { bookComponentVersionId, showHistory }, ctx) => {
  let errors = []

  if (!showHistory) {
    if (bookComponentVersionId) {
      const { jobId } = await Errors.query()
        .findOne({ bookComponentVersionId })
        .orderBy('created', 'desc')

      errors = await Errors.query().where({ jobId }).orderBy('created')
    }
  } else {
    const bookComponentVersion = await BookComponentVersion.query().findOne({
      id: bookComponentVersionId,
    })

    const bookComponent = await BookComponentVersion.query().where({
      bookComponentId: bookComponentVersion.bookComponentId,
    })

    errors = await Errors.query()
      .whereIn(
        'bookComponentVersionId',
        bookComponent.map(bc => bc.id),
      )
      .orderBy('created')
  }

  return errors
}

module.exports = {
  Query: {
    getErrors,
  },
}
