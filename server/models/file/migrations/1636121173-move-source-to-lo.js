/* eslint-disable no-return-await */
const { useTransaction } = require('@coko/server')

// Paths are relative to the generated migrations folder
/* eslint-disable-next-line import/no-unresolved */
const File = require('../server/models/file/file')
/* eslint-disable-next-line import/no-unresolved */
const FileService = require('../server/services/file/fileService')

exports.up = async knex => {
  try {
    return useTransaction(async trx => {
      let files = await File.query(trx)
        .select(['id'])
        .whereNotNull('source')
        .andWhere(builder => {
          builder.whereNull('oid')
        })

      files = files.slice(0, 100)

      await Promise.all(
        files.map(async file => {
          const { source: content, name } = await File.query(trx).findOne({
            id: file.id,
          })

          return await FileService.update(file.id, { content, filename: name })
        }),
      )

      // eslint-disable-next-line no-console
      console.log('Done !!!!!!!!!!1')

      return true
    })
  } catch (error) {
    throw new Error(error)
  }
}
