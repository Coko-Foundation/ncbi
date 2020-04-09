/* eslint-disable import/no-extraneous-dependencies */
const db = require('@pubsweet/db-manager/src/db')

const truncateUsersDB = async () => {
  const truncateQuery = `START TRANSACTION;  TRUNCATE users CASCADE; COMMIT`
  await db.raw(truncateQuery)
}

module.exports = truncateUsersDB

truncateUsersDB()
