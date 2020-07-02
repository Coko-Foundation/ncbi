const { XmlFactory } = require('ncbi-data-services')

module.exports = app => {
  app.get('/downloadTocXml', async (req, res, next) => {
    const { id } = req.query

    const content = await XmlFactory.createToc(id)

    res.setHeader(
      'Content-disposition',
      `attachment; filename=${encodeURIComponent('toc.xml')}`,
    )
    res.setHeader('Content-type', 'text/xml')
    res.end(content)
  })
}
