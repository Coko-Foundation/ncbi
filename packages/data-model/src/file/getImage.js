const File = require('./file')

module.exports = app => {
  // const authBearer = app.locals.passport.authenticate('bearer', {
  //   session: false,
  // })

  app.get('/getImage', async (req, res, next) => {
    const { id, category } = req.query

    const file = await File.query()
      .skipUndefined()
      .findOne({ category, id })

    res.setHeader('Content-type', file.mimeType)
    res.end(file.source)
  })
}
