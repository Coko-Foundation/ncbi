const { useTransaction } = require('@coko/server')
const File = require('./file')
const FileService = require('../../services/file/fileService')

module.exports = app => {
  // const authBearer = app.locals.passport.authenticate('bearer', {
  //   session: false,
  // })

  app.get('/getImage', async (req, res, next) => {
    const { id, category } = req.query

    const { mimeType, oid } = await File.query()
      .skipUndefined()
      .findOne({ category, id })

    res.setHeader('Content-type', mimeType)

    await useTransaction(async transaction => {
      return new Promise(resolve => {
        FileService.read({
          stream: res,
          oid,
          transaction,
          end: resolve,
        })
      })
    })

    res.end()
  })
}
