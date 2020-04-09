const db = require('@pubsweet/db-manager/src/db')
const { user } = require('../cypress/support/credentials')

const truncateDB = async () => {
  const { rows } = await db.raw(`
    SELECT tablename
    FROM pg_tables
    WHERE schemaname = current_schema
  `)
  // console.log(rows)rm

  // ${rows.map(row => `TRUNCATE "${row.tablename}" CASCADE`).join(';')};
  const truncateQuery = `START TRANSACTION; DELETE FROM users WHERE username = ${user.username}; COMMIT`
  await db.raw(truncateQuery)
}

module.exports = truncateDB

truncateDB()
