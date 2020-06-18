const File = require('../file/file')

module.exports = app => {
  // const authBearer = app.locals.passport.authenticate('bearer', {
  //   session: false,
  // })

  app.get('/downloadFileVersion', async (req, res, next) => {
    const { id, category } = req.query

    console.log(id, category)
    const file = await File.query()
      .findOne({ category, id })
      .debug()
    res.setHeader(
      'Content-disposition',
      `attachment; filename=${encodeURIComponent(file.name)}`,
    )
    res.setHeader('Content-type', file.mimeType)
    res.end(file.source)
  })
}
