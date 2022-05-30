const { logger } = require('@coko/server')

class NewVersion {
  constructor(data) {
    this.transaction = data.transaction
  }

  // eslint-disable-next-line class-methods-use-this
  title() {
    return 'Book Version Create Command'
  }

  // eslint-disable-next-line class-methods-use-this
  async run() {
    logger.info('Running command...')
  }
}

module.exports = NewVersion
