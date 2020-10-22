/* eslint-disable global-require */
const model = require('./file')

module.exports = {
  model,
  modelName: 'File',
  server: () => app => require('./getImage')(app),
}
