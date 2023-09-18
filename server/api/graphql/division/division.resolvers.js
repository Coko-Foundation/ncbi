const { paginatedBookComponents } = require('../util')

const Division = require('../../../models/division/division')

const getDivisionResolver = (_, { id }, ctx) => {
  return Division.query().findById(id).throwIfNotFound()
}

module.exports = {
  Query: {
    getDivision: getDivisionResolver,
  },
  Division: {
    async fullBookComponents(division, args, ctx) {
      return division.bookComponents
    },
    async bookComponents(division, args, ctx) {
      const divisionIdField = 'id'
      const useLoader = false // TODO - should be true for nested components
      return paginatedBookComponents(
        division,
        args,
        ctx,
        divisionIdField,
        useLoader,
      )
    },
  },
}
