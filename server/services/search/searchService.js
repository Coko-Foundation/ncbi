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

/** searchOperators
 * graphql search operators
 * see "common.graphql: OperatorInput"
 */
const searchOperators = {
  /** fullSearch
   * Applies complex free text search using postgresql full search syntax.
   * See: https://www.postgresql.org/docs/current/textsearch-intro.html#TEXTSEARCH-MATCHING
   */
  fullSearch: criterion => {
    if (criterion.operator.fullSearch === '') {
      return null
    }

    return {
      whereRaw: [
        'to_tsvector(??) @@ to_tsquery(?)',
        [criterion.field, `${criterion.operator.fullSearch}`],
      ],
    }
  },
  /** eq
   * Applies "=" condition.
   */
  eq: criterion => {
    if (criterion.operator.eq === '' || criterion.operator.eq === null) {
      return null
    }

    if (criterion.field instanceof String && criterion.field.includes('.')) {
      return parseJsonField(criterion, 'eq')
    }

    return {
      where: [criterion.field, criterion.operator.eq],
    }
  },
  /** noteq
   * Applies "!=" condition.
   */
  noteq: criterion => {
    return {
      whereNot: [criterion.field, criterion.operator.noteq],
    }
  },
  /** in
   * Applies "IN" condition.
   * Eg: title IN ('title a', 'title b']
   */
  in: criterion => {
    return {
      whereIn: [criterion.field, criterion.operator.in],
    }
  },
  /** notin
   * Applies "not in" condition.
   * Eg: title NOT IN ['title a', 'title b']
   */
  notin: criterion => {
    return {
      whereNotIn: [criterion.field, criterion.operator.notin],
    }
  },
  /** le
   * Applies "<=" condition.
   */
  le: criterion => {
    return {
      where: [criterion.field, '<=', criterion.operator.le],
    }
  },
  /** lt
   * Applies "<" condition.
   */
  lt: criterion => {
    return {
      where: [criterion.field, '<', criterion.operator.lt],
    }
  },
  /** ge
   * Applies ">=" condition.
   */
  ge: criterion => {
    return {
      where: [criterion.field, '>=', criterion.operator.ge],
    }
  },
  /** gt
   * Applies ">" condition.
   */
  gt: criterion => {
    return {
      where: [criterion.field, '>', criterion.operator.gt],
    }
  },
  /** contains
   * Applies "ILIKE" condition to find any match in a string.
   * Eg: title ILIKE '%partial title%'
   */
  contains: criterion => {
    if (criterion.operator.contains === '') {
      return null
    }

    return {
      where: [criterion.field, `ilike`, `%${criterion.operator.contains}%`],
    }
  },
  /** notContains
   * Applies "NOT ILIKE" condition to block any match in a string.
   * Eg: title NOT ILIKE '%partial title%'
   */
  notContains: criterion => {
    if (criterion.operator.notContains === '') {
      return null
    }

    return {
      whereNot: [
        criterion.field,
        `ilike`,
        `%${criterion.operator.notContains}%`,
      ],
    }
  },
  /** containsAll
   * Applies a full text search to tokens in a whitespace separated string.
   * A match requires that EVERY token is matched at least once within a string.
   * Complex searches are not allowed and any postgresql full search syntax will
   * be treated as whitespace.
   */
  containsAll: criterion => {
    return {
      whereRaw: [
        'to_tsvector(??) @@ to_tsquery(?)',
        // Replace full search syntax with "&"; ie: "and" tokens together
        [
          criterion.field,
          `${replace(
            criterion.operator.containsAll.trim(),
            /([\s&|]|:\*)+/g,
            '&',
          )}`,
        ],
      ],
    }
  },
  /** containsAny
   * Applies a full text search to tokens in a whitespace separated string.
   * A match requires that AT LEAST ONE token is matched at least once within a
   * string.
   * Complex searches are not allowed and any postgresql full search syntax will
   * be treated as whitespace.
   */
  containsAny: criterion => {
    if (criterion.operator.containsAny === '') {
      return null
    }

    return {
      whereRaw: [
        'to_tsvector(??) @@ to_tsquery(?)',
        // Replace full search syntax with "|"; ie: "or" tokens together
        [
          criterion.field,
          `${replace(
            criterion.operator.containsAny.trim(),
            /([\s&|]|:\*)+/g,
            '|',
          )}`,
        ],
      ],
    }
  },
  /** containsNone
   * Applies a full text search to tokens in a whitespace separated string.
   * A match requires that NO tokens are matched within a string.
   * Complex searches are not allowed and any postgresql full search syntax will
   * be treated as whitespace.
   */
  containsNone: criterion => {
    return {
      whereRaw: [
        'to_tsvector(??) @@ to_tsquery(?) IS NOT TRUE',
        // Replace full search syntax with "|"; ie: "or" tokens together
        [
          criterion.field,
          `${replace(
            criterion.operator.containsNone.trim(),
            /([\s&|]|:\*)+/g,
            '|',
          )}`,
        ],
      ],
    }
  },
  /** beginsWith
   * Applies "ILIKE" condition to find match at the start of a string.
   * Eg: title ILIKE 'partial title%'
   */
  beginsWith: criterion => {
    if (criterion.operator.beginsWith === '') {
      return null
    }

    return {
      where: [criterion.field, `ilike`, `${criterion.operator.beginsWith}%`],
    }
  },
  /** endsWith
   * Applies "ILIKE" condition to find match at the end of a string.
   * Eg: title ILIKE '%partial title'
   */
  endsWith: criterion => {
    if (criterion.operator.endsWith === '') {
      return null
    }

    return {
      where: [criterion.field, `ilike`, `%${criterion.operator.endsWith}`],
    }
  },
}

class SearchService {
  constructor(Model, options = {}) {
    this.debug = options.debug || false
    this.model = Model
    this.skip = options.skip || 0
    this.take = options.take || -1
    this.converters = options.converters || {}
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
      this.model = this.query.modelClass()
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
      if (
        criterion.field instanceof String &&
        this.converters[criterion.field]
      ) {
        const operator = Object.keys(criterion.operator)[0]

        // eslint-disable-next-line no-param-reassign
        criterion.operator[operator] = this.converters[criterion.field](
          criterion.operator[operator],
        )
      }

      return operatorFn(criterion)
    }

    if ('is' in criterion.operator) {
      if (criterion.field instanceof String && criterion.field.includes('.')) {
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

    return this.debug ? this.query.debug() : this.query
  }
}

module.exports = SearchService
