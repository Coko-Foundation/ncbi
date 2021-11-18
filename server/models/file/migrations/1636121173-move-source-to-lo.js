/* eslint-disable no-return-await */
// const { useTransaction } = require('@coko/server')

// Paths are relative to the generated migrations folder
/* eslint-disable-next-line import/no-unresolved */
const File = require('../server/models/file/file')
/* eslint-disable-next-line import/no-unresolved */
const FileService = require('../server/services/file/fileService')

exports.up = async knex => {
  try {
    const files = await File.query().select(['id']).whereNotNull('source')

    return Promise.all(
      files.map(async file => {
        const { source: content, name } = await File.query().findOne({
          id: file.id,
        })

        return await FileService.update(file.id, { content, filename: name })
      }),
    )
  } catch (error) {
    throw new Error(error)
  }
}
