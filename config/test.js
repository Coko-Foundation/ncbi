const { raw } = require('config/raw')
const winston = require('winston')
require('winston-daily-rotate-file')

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
  dbManager: {
    admin: true,
    email: 'admin@admin.com',
    password: 'testpassword',
    username: 'testusername',
  },
  'pubsweet-server': {
    logger: raw(logger),
    db: {
      database: 'ncbi_dev_test',
      password: 'secretpassword',
      port: 5432,
      user: 'dev',
    },
    host: 'http://localhost',
    pool: {
      idleTimeoutMillis: 1000,
      max: 1,
      min: 0,
    },
    port: 3000,
    secret: 'somesecret',
  },
}
