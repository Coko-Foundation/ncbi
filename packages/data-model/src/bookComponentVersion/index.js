/* eslint-disable global-require */
const model = require('./bookComponentVersion')

module.exports = {
  model,
  modelName: 'BookComponentVersion',
  server: () => app => require('./downloadEndPoint')(app),
}
