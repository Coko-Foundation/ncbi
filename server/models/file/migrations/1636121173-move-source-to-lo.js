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
      let files = await File.query()
        .select(['id'])
        .whereNotNull('source')
        .andWhere(builder => {
          builder.whereNull('oid')
        })

      files = files.slice(0, 100)

      // eslint-disable-next-line no-plusplus
      for (let i = 0, len = files.length; i < len; i++) {
        // eslint-disable-next-line no-console
        console.log(i)

        // eslint-disable-next-line no-await-in-loop
        const { source: content, name } = await File.query().findOne({
          id: files[i].id,
        })

        // eslint-disable-next-line no-await-in-loop
        await FileService.update(files[i].id, {
          content,
          filename: name,
        })
      }
    })
  } catch (error) {
    throw new Error(error)
  }
}
