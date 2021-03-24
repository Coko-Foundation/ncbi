const { raw } = require('config/raw')
const path = require('path')
const winston = require('winston')

const { splat, combine, timestamp, printf } = winston.format

const components = require('./components')
const permissions = require('../server/api/graphql/_permissions')

const logger = winston.createLogger({
  levels: {
    kafka: 0,
    error: 1,
    warning: 2,
    warn: 3,
    status: 4,
    info: 5,
    debug: 6,
  },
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
  transports: [
    new winston.transports.Console({
      handleExceptions: true,
    }),
  ],
})

module.exports = {
  authsome: {
    mode: path.join(__dirname, 'authsome.js'),
  },
  mailer: {
    path: `${__dirname}/mailer`,
  },
  ncbi: {
    ftp: {
      host: '',
      password: '',
      user: '',
    },
  },
  publicKeys: ['pubsweet-client'],
  pubsweet: { components },
  'pubsweet-client': {
    'login-redirect': '/',
  },
  'pubsweet-server': {
    app: path.resolve(__dirname, '..', 'server', 'server.js'),
    enableExperimentalGraphql: true,
    events: [
      { readyToPublish: ['CreateBotComment'] },
      { published: ['CreateBotComment'] },
      { newFileVersion: ['CreateBotComment'] },
      { messageSend: ['NotifyUsers'] },
      { BookComponentUpdated: ['UpdateXmlFile'] },
    ],
    logger: raw(logger),
    pool: { idleTimeoutMillis: 1000, max: 10, min: 0 },
    tokenExpiresIn: '360 days',
    useJobQueue: false,
  },
  permissions,
}
