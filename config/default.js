const path = require('path')
const winston = require('winston')

const components = require('./components')
const permissions = require('../server/api/graphql/_permissions')

const logger = new winston.Logger({
  transports: [
    new winston.transports.Console({
      colorize: true,
      handleExceptions: true,
      humanReadableUnhandledException: true,
      prettyPrint: true,
    }),
  ],
})

module.exports = {
  authsome: {
    mode: path.join(__dirname, 'authsome.js'),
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
      { published: ['CreateBotComment', 'CreateTocXml'] },
      { newFileVersion: ['CreateBotComment'] },
      { messageSend: ['NotifyUsers'] },
      { BookComponentUpdated: ['UpdateXmlFile'] },
      { BookComponentConversionEnd: ['CreatePreview'] },
      { BookXmlConversionEnd: ['CreatePreview'] },
      { ChapterXmlConversionEnd: ['CreatePreview'] },
      { BookComponentPreviewEnd: ['Publish'] },
      { FtpSubmitPackageEnd: [] },
    ],
    logger,
    pool: { idleTimeoutMillis: 1000, max: 10, min: 0 },
    tokenExpiresIn: '360 days',
    useJobQueue: false,
  },
  permissions,
}
