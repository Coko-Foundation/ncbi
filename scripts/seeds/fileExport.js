// const { logger } = require('@coko/server')
// const { File } = require('@pubsweet/models')

const run = async () => {
  // const files = await File.query().where({ category: 'converted' })
  // const knex = File.knex()
  // // eslint-disable-next-line no-plusplus
  // for (let i = 0; i < files.length; i++) {
  //   logger.info(`>>> Extracting file ${files[i].name}`)
  //   // eslint-disable-next-line no-await-in-loop
  //   await knex.raw(
  //     `select lo_export(oid,'/tmp/convertedFiles/${files[i].name}') from files where oid = ${files[i].oid};`,
  //   )
  //   logger.info(`>>> file ${files[i].name} extracted successfully`)
  //   logger.info(`>>> Extracted ${i} from ${files.length}`)
  // }
}

module.exports = run
