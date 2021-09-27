const {
  logger: { getRawLogger },
} = require('@coko/server')

const logger = getRawLogger()

class BaseCommand {
  constructor(data, commandPool) {
    this.data = data
    this.commandPool = commandPool
  }

  async executeCommand(command) {
    let commandEntity = null
    let response = {}

    commandEntity = new this.commandPool[command](this.data)

    if (commandEntity.validate && !(await commandEntity.validate())) {
      throw new Error(
        `Validation Failure for command: ${commandEntity.title()}`,
      )
    } else {
      logger.info(`Start execution of ${commandEntity.title()} - ${command}`)
      response = await commandEntity.run()
    }

    return response
  }
}

module.exports = BaseCommand
