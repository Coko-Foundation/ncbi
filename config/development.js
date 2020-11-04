const { deferConfig } = require('config/defer')

module.exports = {
  'pubsweet-client': {
    baseUrl: deferConfig(
      cfg => `http://localhost:${cfg['pubsweet-server'].port}`,
    ),
  },
  'pubsweet-server': {
    host: 'localhost',
    port: 3000,
  },
}
