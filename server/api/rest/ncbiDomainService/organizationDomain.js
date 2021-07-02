const createPublisher = require('../../../../cypress/fixtures/ncbiDomain/createPublisher')
const updatePublisher = require('../../../../cypress/fixtures/ncbiDomain/updatePublisher')

module.exports = app => {
  app.get('/books/domain-service/publishers/:id(\\d+$)', async (req, res) => {
    const { id } = req.query
    const file = await File.query().findOne({ id })

    res.setHeader('Content-type', file.mimeType)
    res.end(file.source)
  })

  app.post('/books/domain-service/publishers/', async (req, res) => {
    res.setHeader('Content-type', 'application/json')
    res.status(201)

    res.send(createPublisher)
  })

  app.patch('/books/domain-service/publishers/:id(\\d+$)', async (req, res) => {
    res.setHeader('Content-type', 'application/json')
    res.status(204)

    res.send(updatePublisher)
  })
}
