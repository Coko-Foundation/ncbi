const path = require('path')
const components = require('./components')
const permissions = require('../server/api/graphql/_permissions')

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
      { published: ['CreateBotComment'] },
      { newFileVersion: ['CreateBotComment'] },
      { messageSend: ['NotifyUsers'] },
      { BookComponentUpdated: ['UpdateXmlFile'] },
      { BookComponentConversionEnd: ['CreatePreview'] },
      { BookXmlConversionEnd: ['CreatePreview'] },
      { ChapterXmlConversionEnd: ['CreatePreview'] },
      { BookComponentPreviewEnd: ['Publish'] },
      { FtpSubmitPackageEnd: [] },
    ],
    pool: { idleTimeoutMillis: 1000, max: 10, min: 0 },
    tokenExpiresIn: '360 days',
    useJobQueue: false,
  },
  permissions,
}
