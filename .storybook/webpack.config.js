const rules = require('../webpack/common-rules')

module.exports = async ({ config }) => {
  if (config.name !== 'manager') {
    // eslint-disable-next-line no-param-reassign
    config.module.rules = rules
  }

  return config
}
