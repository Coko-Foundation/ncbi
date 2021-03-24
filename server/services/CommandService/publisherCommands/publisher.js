const BaseCommand = require('../baseCommand')

const { GetPublisher, CreateCommand } = require('./commands')

const COMMANDS = {
  getPublisher: GetPublisher,
  create: CreateCommand,
}

class Publisher extends BaseCommand {
  constructor(props) {
    super(props, COMMANDS)
  }
}

module.exports = Publisher
