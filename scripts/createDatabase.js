/* eslint-disable import/no-extraneous-dependencies */
const db = require('@pubsweet/db-manager/src/db')

const database = process.env.POSTGRES_DB
const user = process.env.POSTGRES_USER
const createDatabase = async () => {
  try {
    const res = await db.raw(
      `SELECT true FROM pg_database WHERE datname='${database}'`,
    )
    if (res.rowCount === 0) {
      await db.raw(
        `CREATE DATABASE ${database} OWNER=${user} TEMPLATE=template1;`,
      )
    }
  } catch (e) {
    process.exit(1)
  }
}

module.exports = createDatabase

createDatabase()
