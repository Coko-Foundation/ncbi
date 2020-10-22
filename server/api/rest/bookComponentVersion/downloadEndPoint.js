const File = require('../../../models/file/file')

module.exports = app => {
  // const authBearer = app.locals.passport.authenticate('bearer', {
  //   session: false,
  // })

  app.get('/downloadFileVersion', async (req, res, next) => {
    const { id, category } = req.query
    const file = await File.query().findOne({ category, id })
    res.setHeader(
      'Content-disposition',
      `attachment; filename=${encodeURIComponent(file.name)}`,
    )
    res.setHeader('Content-type', file.mimeType)
    res.end(file.source)
  })
}
