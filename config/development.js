const { deferConfig } = require('config/defer')

module.exports = {
  'pubsweet-client': {
    baseUrl: deferConfig(
      cfg => `http://localhost:${cfg['pubsweet-server'].port}`,
    ),
    myNcbi: 'https://www.ncbi.nlm.nih.gov/labs/account/?back_url=',
  },
  'pubsweet-server': {
    host: 'localhost',
    port: 3000,
    secret: 'secret-string',
    db: {
      database: 'ncbi_dev',
      host: 'localhost',
      password: 'secretpassword',
      port: 5400,
      user: 'dev',
    },
  },
}
