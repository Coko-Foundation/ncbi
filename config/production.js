const { deferConfig } = require('config/defer')
const { raw } = require('config/raw')
const winston = require('winston')

const { splat, combine, timestamp, printf } = winston.format

const logger = winston.createLogger({
  format: combine(
    // colorize({ all: true }),
    timestamp(),
    splat(),
    printf(info => {
      return `${info.timestamp} [${info.level}] : ${JSON.stringify(
        info.message,
      )} ${(info[Symbol.for('splat')] || []).join(' ')}`
    }),
  ),
  transports: [new winston.transports.Console()],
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
    logger: raw(logger),
  },
}
