const { deferConfig } = require('config/defer')
const winston = require('winston')

const logger = new winston.Logger({
  transports: [
    new winston.transports.Console({
      colorize: true,
      handleExceptions: true,
      humanReadableUnhandledException: true,
      prettyPrint: true,
      timestamp: true,
    }),
  ],
})

module.exports = {
  mailer: {
    transport: {
      secure: false,
    },
  },
  'pubsweet-client': {
    baseUrl: deferConfig(cfg => cfg['pubsweet-server'].publicUrl),
    myNcbi: 'https://www.ncbi.nlm.nih.gov/labs/account/?back_url=',
  },
  'pubsweet-server': {
    logger,
  },
}
