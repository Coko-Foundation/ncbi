/* eslint-disable no-return-await */
const isEmpty = require('lodash/isEmpty')

class SearchService {
  constructor(Model, options = {}) {
    this.skip = options.skip || 0
    this.take = options.take || 20
    this.filter = options.filter || []
    this.sort = options.sort || { direction: 'asc', field: ['id'] }
    this.textFullSearch = options.textFullSearch || null

    this.query = Model.query()
  }

  get metadata() {
    return {
      skip: this.skip,
      take: this.take,
      total: this.total[0].count,
    }
  }

  select() {
    this.query = this.query.clearSelect()
    return this
  }

  whereClause() {
    if (this.filter.length > 0) {
      const reducer = (accumulator, currentValue) => {
        const fn = Object.keys(currentValue)[0]
        return accumulator[fn].apply(this.query, currentValue[fn])
      }
      this.query = this.filter.reduce(reducer, this.query)
    }
    return this
  }

  limit() {
    if (this.take < 0) return this
    this.query = this.query.limit(this.take)
    return this
  }

  offset() {
    if (this.take < 0) return this
    this.query = this.query.offset(this.skip)
    return this
  }

  order() {
    if (!isEmpty(this.sort)) {
      this.query = this.query.orderBy(this.sort.field[0], this.sort.direction)
    }
    return this
  }

  async search() {
    this.whereClause()
    this.total = await this.query.count('*')

    this.select()
      .offset()
      .limit()
      .order()

    return await this.query.debug()
  }
}

module.exports = SearchService
