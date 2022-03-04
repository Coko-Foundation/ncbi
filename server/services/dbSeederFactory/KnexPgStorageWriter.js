class KnexPgStorageWriter {
  constructor(knex) {
    this.knex = knex
  }

  insert = async (tableName, data) => {
    const [result] = await this.knex(tableName).insert(data, '*')
    return {
      ...result,
      ...data,
    }
  }
}

module.exports = KnexPgStorageWriter
