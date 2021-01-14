/* eslint-disable no-return-await */
const isEmpty = require('lodash/isEmpty')

class SearchService {
  constructor(Model, options = {}) {
    this.skip = options.skip || 0
    this.take = options.take || -1
    this.filter = this.parseOptionsToFilter(options.filter || [])
    this.join = options.join || []
    this.groupBy = options.groupBy || null
    this.sort = options.sort || null
    this.having = options.having || {}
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

  // eslint-disable-next-line class-methods-use-this
  parseOptionsToFilter(filter) {
    return filter
      .map(f => {
        if (isEmpty(f.operator)) return null

        if (f.operator.fullSearch === '') {
          return null
        }

        if (f.operator.fullSearch) {
          return {
            whereRaw: [
              `${f.field} @@ to_tsquery(?)`,
              [`${f.operator.fullSearch}:*`],
            ],
          }
        }

        if (f.operator.eq) {
          return {
            where: [f.field, f.operator.eq],
          }
        }

        return f
      })
      .filter(f => f != null)
  }

  select(select) {
    this.query = this.query.clearSelect()

    if (isEmpty(select)) {
      this.query.select()
    } else {
      this.query.select(select)
    }

    return this
  }

  joinClause() {
    if (this.join.length > 0) {
      const reducer = (accumulator, currentValue) => {
        const fn = Object.keys(currentValue)[0]
        return accumulator[fn].apply(this.query, currentValue[fn])
      }

      this.query = this.join.reduce(reducer, this.query)
    }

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

  groupby() {
    if (!this.groupBy) return this
    this.query = this.query.groupBy(this.groupBy)
    return this
  }

  rawHaving() {
    if (isEmpty(this.having)) return this
    this.query = this.query.havingRaw(this.having.query, this.having.value)
    return this
  }

  order() {
    if (!isEmpty(this.sort)) {
      this.query = this.query.orderBy(this.sort.field[0], this.sort.direction)
    }

    return this
  }

  async search(select = {}) {
    this.joinClause()
    this.whereClause()
    this.total = await this.query.count('*')

    this.select(select).groupby().rawHaving().offset().limit().order()
    return await this.query
  }
}

module.exports = SearchService
