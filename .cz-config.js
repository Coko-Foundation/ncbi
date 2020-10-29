const { commitizen } = require('@coko/lint')

commitizen.scopes = [
  'app',
  'webpack',
  'api',
  'models',
  'client',
  'server',
  'config',
  '*',
]

module.exports = commitizen
