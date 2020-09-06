/* eslint-disable global-require */
module.exports = {
  ...require('./graphql'),
  model: require('./message'),
  modelName: 'Message',
}
