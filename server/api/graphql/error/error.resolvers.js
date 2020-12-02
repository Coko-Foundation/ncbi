const {
  BookComponentVersion,
  BookComponent,
  Errors,
} = require('@pubsweet/models')

const getErrors = async (_, { bookComponentVersionId, showHistory }, ctx) => {
  let errors = []

  if (!showHistory) {
    if (bookComponentVersionId) {
      errors = await Errors.query().where({ bookComponentVersionId })
    }
  } else {
    const bookComponentVersion = await BookComponentVersion.query().findOne({
      id: bookComponentVersionId,
    })

    const bookComponent = await BookComponent.query().findOne({
      bookComponentVersionId: bookComponentVersion.bookComponentId,
    })

    errors = await Errors.query().where({
      bookComponentId: bookComponent.id,
    })
  }

  return errors
}

module.exports = {
  Query: {
    getErrors,
  },
}
