const { deferConfig } = require('config/defer')

module.exports = {
  mailer: {
    transport: {
      secure: true,
    },
  },
  'pubsweet-client': {
    baseUrl: deferConfig(
      cfg => `${cfg['pubsweet-server'].host}:${cfg['pubsweet-server'].port}`,
    ),
    myNcbi: 'https://www.ncbi.nlm.nih.gov/labs/account/?back_url=',
  },
}
