const { deferConfig } = require('config/defer')
const { raw } = require('config/raw')
const winston = require('winston')
require('winston-daily-rotate-file')

const fs = require('fs')

const { splat, combine, timestamp, printf } = winston.format

const logDir = `logs/`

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
    new winston.transports.Console(),
  ],
  exceptionHandlers: [
    new winston.transports.File({
      filename: `${logDir}/exceptions-${logDate}.log`,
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
    logger: raw(logger),
  },
}
