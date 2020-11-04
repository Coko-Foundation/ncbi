const { deferConfig } = require('config/defer')

module.exports = {
  'pubsweet-client': {
    baseUrl: deferConfig(
      cfg => `${cfg['pubsweet-server'].host}:${cfg['pubsweet-server'].port}`,
    ),
  },
  'pubsweet-server': {
    port: 3010,
  },
}
