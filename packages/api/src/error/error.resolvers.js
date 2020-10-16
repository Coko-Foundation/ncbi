const {
  model: BookComponentVersion,
} = require('ncbi-data-model/src/bookComponentVersion')
const { model: BookComponent } = require('ncbi-data-model/src/bookComponent')
const { model: Errors } = require('ncbi-data-model/src/error')

const getErrors = async (_, { bookComponentVersionId, showHistory }, ctx) => {
  let errors = []
  if (!showHistory) {
    errors = await Errors.query().where({ bookComponentVersionId })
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
