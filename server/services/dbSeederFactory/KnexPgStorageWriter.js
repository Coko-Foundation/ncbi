class KnexPgStorageWriter {
  constructor(knex) {
    this.knex = knex
  }

  insert = async (tableName, data) => {
    let result = null

    // try {
    // eslint-disable-next-line no-param-reassign
    // data = mapValues(data, str => str.replace(/['"]+/g, ''))

    result = await tableName.query().insert(data)
    // } catch (e) {
    //   console.log(e, data, tableName)
    // }

    return {
      ...result,
      ...data,
    }
  }
}

module.exports = KnexPgStorageWriter
