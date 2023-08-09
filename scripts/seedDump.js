const { logger, db } = require('@coko/server')

const applyDump = async (dumpSql, dumpName = '') => {
  if (dumpSql) {
    await db.raw(dumpSql)
    logger.info(`Applied dump ${dumpName}`)
  }

  return true
}

module.exports = applyDump
