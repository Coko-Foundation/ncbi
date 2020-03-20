/* eslint-disable no-return-await */
const isEmpty = require('lodash/isEmpty')

class SearchService {
  constructor(Model, options = {}) {
    this.skip = options.skip || 0
    this.take = options.take || 20
    this.filter = {}
    this.sort = options.sort || {}

    this.query = Model.query()
  }

  get metadata() {
    return {
      skip: this.skip,
      take: this.take,
      total: this.total,
    }
  }

  whereClause() {
    if (!isEmpty(this.filter)) {
      this.query = this.query.where()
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
      console.log(this.sort, 'sortingggggg')
      this.query = this.query.orderBy('name', 'desc')
    }
    return this
  }

  async search() {
    this.total = (await this.query).length
    this.whereClause()
      .offset()
      .limit()
      .order()
    return await this.query
  }
}
module.exports = SearchService
