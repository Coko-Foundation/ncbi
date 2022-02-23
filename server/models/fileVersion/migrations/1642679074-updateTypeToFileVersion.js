// Paths are relative to the generated migrations folder
/* eslint-disable-next-line import/no-unresolved */
const FileVersion = require('../server/models/fileVersion/fileVersion')

exports.up = async knex => {
  try {
    await FileVersion.query().patch({ type: 'fileVersion' })
  } catch (error) {
    throw new Error(error)
  }
}
