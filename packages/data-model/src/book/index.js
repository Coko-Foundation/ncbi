/* eslint-disable global-require */
const model = require('./book')

module.exports = {
  model,
  modelName: 'Book',
  server: () => app => require('./downloadEndPoint')(app),
}
