/* eslint-disable global-require */

module.exports = {
  server: () => app => require('./domainService.js')(app),
}
