const { deferConfig } = require('config/defer')
const path = require('path')
// const winston = require('winston')
const mailgun = require('nodemailer-mailgun-transport')

const components = require('./components.json')
const permissions = require('../permissions')

const mailTransport = mailgun({
  auth: {
    api_key: deferConfig(cfg => cfg.apiKey),
    domain: deferConfig(cfg => cfg.domain),
  },
})

// const logger = new winston.createLogger({
//   transports: [
//     new winston.transports.Console({
//       colorize: true,
//       // level: 'debug',
//     }),
//   ],
// })

module.exports = {
  authsome: {
    mode: path.join(__dirname, 'authsome.js'),
    teams: {
      adminOrganisation: {
        name: 'Admin',
      },
      author: {
        name: 'Author',
      },
      dataSupplier: {
        name: 'Data Supplier',
      },
      editor: {
        name: 'Editor',
      },
      reviewer: {
        name: 'Reviewer',
      },
      user: {
        name: 'General User',
      },
    },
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
  publicKeys: ['pubsweet-client', 'authsome', 'pubsweet'],
  pubsweet: { components },
  'pubsweet-client': {
    'login-redirect': '/',
  },
  'pubsweet-server': {
    app: path.resolve(__dirname, '..', 'server.js'),
    db: {
      database: 'ncbi_dev',
      host: 'localhost',
      password: 'secretpassword',
      port: 5400,
      user: 'dev',
    },
    port: 3000,
    baseUrl: deferConfig(
      cfg => `${cfg['pubsweet-server'].host}:${cfg['pubsweet-server'].port}`,
    ),
    enableExperimentalGraphql: true,
    events: [
      { readyToPublish: ['CreateBotComment'] },
      { published: ['CreateBotComment'] },
      { newFileVersion: ['CreateBotComment'] },
      { messageSend: ['NotifyUsers'] },
    ],
    // logger,
    pool: { idleTimeoutMillis: 1000, max: 10, min: 0 },
    tokenExpiresIn: '360 days',
    uploads: 'uploads',
    secret: 'secret-string',
  },
  validations: path.join(__dirname, 'validations'),
  permissions,
}
