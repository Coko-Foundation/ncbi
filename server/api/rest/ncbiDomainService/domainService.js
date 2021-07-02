const createPublisher = require('../../../../cypress/fixtures/ncbiDomain/createPublisher')
const updatePublisher = require('../../../../cypress/fixtures/ncbiDomain/updatePublisher')
const createBook = require('../../../../cypress/fixtures/ncbiDomain/createBook')
const updateBook = require('../../../../cypress/fixtures/ncbiDomain/updateBook')
const getBook = require('../../../../cypress/fixtures/ncbiDomain/getBook')

module.exports = app => {
  // Organization Domain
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

  // Book Domain
  app.get('/books/domain-service/domains/:id(\\d+$)', async (req, res) => {
    res.setHeader('Content-type', 'application/json')
    res.status(200)

    res.send(getBook)
  })

  app.post('/books/domain-service/domains/', async (req, res) => {
    res.setHeader('Content-type', 'application/json')
    res.status(201)

    res.send(createBook)
  })

  app.patch('/books/domain-service/domains/:id(\\d+$)', async (req, res) => {
    res.setHeader('Content-type', 'application/json')
    res.status(204)

    res.send(updateBook)
  })
}
