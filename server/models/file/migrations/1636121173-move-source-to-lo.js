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

      files = files.slice(0, 10)

      const filesWithContent = await Promise.all(
        files.map(file =>
          File.query(trx).findOne({
            id: file.id,
          }),
        ),
      )

      await Promise.all(
        filesWithContent.map(({ source: content, name, id }) =>
          FileService.update(id, {
            content,
            filename: name,
          }),
        ),
      )
    })
  } catch (error) {
    throw new Error(error)
  }
}
