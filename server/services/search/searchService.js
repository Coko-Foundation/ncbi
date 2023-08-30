const { get, isEmpty, isFunction, upperFirst, replace } = require('lodash')

const parseJsonField = (criterion, operator) => {
  const pieces = criterion.field.split('.')
  const lastPiece = pieces.pop()
  const objForQuery = {}
  objForQuery[lastPiece] = criterion.operator[operator]

  return {
    whereJsonSupersetOf: [pieces.join(':'), objForQuery],
  }
}

// Implement graphql search operators; see "common.graphql: OperatorInput"
const searchOperators = {
  fullSearch: criterion => {
    if (criterion.operator.fullSearch === '') {
      return null
    }

    return {
      whereRaw: [
        `${criterion.field} @@ to_tsquery(?)`,
        [`${criterion.operator.fullSearch}:*`],
      ],
    }
  },
  containsAny: criterion => {
    if (criterion.operator.containsAny === '') {
      return null
    }

    return {
      whereRaw: [
        `to_tsvector(${criterion.field}) @@ to_tsquery(?)`,
        // Replace full search syntax with "|"; ie: "or" tokens together
        [`${replace(criterion.operator.containsAny, /([\s&|]|:\*)+/g, '|')}`],
      ],
    }
  },
  eq: criterion => {
    if (criterion.operator.eq === '' || criterion.operator.eq === null) {
      return null
    }

    if (criterion.field.includes('.')) {
      return parseJsonField(criterion, 'eq')
    }

    return {
      where: [criterion.field, criterion.operator.eq],
    }
  },
  noteq: criterion => {
    return {
      whereNot: [criterion.field, criterion.operator.noteq],
    }
  },

  le: criterion => {
    return {
      where: [criterion.field, '<=', criterion.operator.le],
    }
  },
  lt: criterion => {
    return {
      where: [criterion.field, '<', criterion.operator.lt],
    }
  },
  ge: criterion => {
    return {
      where: [criterion.field, '>=', criterion.operator.ge],
    }
  },
  gt: criterion => {
    return {
      where: [criterion.field, '>', criterion.operator.gt],
    }
  },
  contains: criterion => {
    if (criterion.operator.contains === '') {
      return null
    }

    return {
      where: [
        `${criterion.field}`,
        `ilike`,
        `%${criterion.operator.contains}%`,
      ],
    }
  },
  //  notContains: String
  //  beginsWith: String
}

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

    this.or = options.or

    if (Model.query === undefined) {
      // Assume that model is already a query
      this.query = Model
    } else {
      // Assume that Model is a subclass of BaseModel
      this.query = Model.query()
    }
  }

  get metadata() {
    return {
      skip: this.skip,
      take: this.take,
      total: this.total[0].count,
    }
  }

  /* eslint-disable-next-line class-methods-use-this */
  parseCriterion(criterion) {
    if (isEmpty(criterion.operator) && !Array.isArray(criterion.or)) return null

    if (criterion.or) {
      const orCriteria = this.parseOptionsToFilter(criterion.or)

      const orFn = builder => {
        orCriteria.reduce((accumulator, current, index) => {
          const fn = Object.keys(current)[0]
          const fnArgs = current[fn]

          if (index === 0) return builder[fn](...fnArgs)
          // get the equivalent "orWhereXYZ" function for fn
          return builder[`or${upperFirst(fn)}`](...fnArgs)
        }, builder)
      }

      return { where: orFn }
    }

    // Get the searchOperators function matching criterion.operator.<keys[0]>
    const operatorFn = get(
      searchOperators,
      Object.keys(criterion.operator)[0],
      null,
    )

    if (isFunction(operatorFn)) {
      return operatorFn(criterion)
    }

    if ('is' in criterion.operator) {
      if (criterion.field.includes('.')) {
        return parseJsonField(criterion, 'is')
      }

      return {
        where: [criterion.field, criterion.operator.is],
      }
    }

    return criterion
  }

  parseOptionsToFilter(filter) {
    const parsed = filter
      .map(f => this.parseCriterion(f))
      .filter(f => f != null)

    return parsed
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
        let whereArgs = currentValue[fn]
        if (isFunction(whereArgs)) whereArgs = [whereArgs]

        return accumulator[fn].apply(this.query, whereArgs)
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

    return this.query
  }
}

module.exports = SearchService
