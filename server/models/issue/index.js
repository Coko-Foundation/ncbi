/* eslint-disable global-require */
module.exports = {
  ...require('./graphql'),
  models: [{ modelName: 'Issue', model: require('./issue') }],
}
