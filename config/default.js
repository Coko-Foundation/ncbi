const { deferConfig } = require('config/defer')
const path = require('path')
const winston = require('winston')
const mailgun = require('nodemailer-mailgun-transport')

const components = require('./components.json')

const mailTransport = mailgun({
  auth: {
    api_key: deferConfig(cfg => cfg.apiKey),
    domain: deferConfig(cfg => cfg.domain),
  },
})

const logger = new winston.Logger({
  transports: [
    new winston.transports.Console({
      colorize: true,
      // level: 'debug',
    }),
  ],
})

module.exports = {
  authsome: {
    mode: path.join(__dirname, 'authsome.js'),
    teams: {},
  },
  mailer: {
    from: '',
    path: `${__dirname}/mailer`,
    transport: {
      mailTransport,
    },
  },
  publicKeys: ['pubsweet-client', 'authsome', 'pubsweet', 'validations'],
  pubsweet: { components },
  'pubsweet-client': {
    API_ENDPOINT: '/api',
  },
  'pubsweet-server': {
    baseUrl: deferConfig(
      cfg => `${cfg['pubsweet-server'].host}:${cfg['pubsweet-server'].port}`,
    ),
    enableExperimentalGraphql: true,
    logger,
    pool: { min: 0, max: 10, idleTimeoutMillis: 1000 },
    tokenExpiresIn: '360 days',
    uploads: 'uploads',
  },
  schema: {},
  //validations: path.join(__dirname, 'validations'),
}
