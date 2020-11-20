const { deferConfig } = require('config/defer')
const { raw } = require('config/raw')
const fs = require('fs')
const path = require('path')
const winston = require('winston')

const { splat, combine, timestamp, printf } = winston.format
const mailgun = require('nodemailer-mailgun-transport')

const components = require('./components')
const permissions = require('../server/api/graphql/_permissions')

const mailTransport = mailgun({
  auth: {
    api_key: deferConfig(cfg => cfg.apiKey),
    domain: deferConfig(cfg => cfg.domain),
  },
})

const logDir = `logs/${process.env.NODE_ENV}`
if (!fs.existsSync(logDir)) {
  fs.mkdirSync(logDir, { recursive: true })
}
const date = new Date()
const logDate = `${date.getDate()}-${date.getMonth() + 1}-${date.getFullYear()}`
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
    new winston.transports.File({
      level: 'kafka',
      filename: `${logDir}/kafka-${logDate}.log`,
      handleExceptions: true,
      json: true,
      colorize: 'all',
    }),
    new winston.transports.File({
      level: 'info',
      filename: `${logDir}/app-${logDate}.log`,
      handleExceptions: true,
      json: true,
      colorize: 'all',
    }),
    new winston.transports.File({
      level: 'error',
      filename: `${logDir}/error-${logDate}.log`,
      handleExceptions: true,
      json: true,
      colorize: 'all',
    }),
    new winston.transports.Console({
      handleExceptions: true,
    }),
  ],
  exceptionHandlers: [
    new winston.transports.File({
      filename: `${logDir}/exceptions-${logDate}.log`,
    }),
  ],
})

module.exports = {
  authsome: {
    mode: path.join(__dirname, 'authsome.js'),
  },
  mailer: {
    from: '',
    path: `${__dirname}/mailer`,
    transport: {
      mailTransport,
    },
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
    uploads: 'uploads',
  },
  permissions,
}
