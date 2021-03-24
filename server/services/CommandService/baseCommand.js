class BaseCommand {
  constructor(data, commandPool) {
    this.data = data
    this.commandPool = commandPool
  }

  async executeCommand(command) {
    let commandEntity = null
    let response = {}

    try {
      commandEntity = new this.commandPool[command](this.data)

      if (commandEntity.validate && !(await commandEntity.validate())) {
        throw new Error(
          `Validation Failure for command: ${commandEntity.title()}`,
        )
      } else {
        response = await commandEntity.run()
      }

      return response
    } catch (e) {
      return e
    }
  }
}

module.exports = BaseCommand
