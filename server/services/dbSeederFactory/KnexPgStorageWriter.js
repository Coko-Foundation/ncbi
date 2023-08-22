// const mapValues = require('lodash/mapValues')

class KnexPgStorageWriter {
  constructor(knex) {
    this.knex = knex
  }

  insert = async (tableName, data) => {
    const result = await tableName.query(this.knex).insert(data)

    return {
      ...result,
      ...data,
    }
  }
}

module.exports = KnexPgStorageWriter
