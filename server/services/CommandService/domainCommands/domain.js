const BaseCommand = require('../baseCommand')

const { CreateCommand, UpdateCommand, GetDetails } = require('./commands')

const COMMANDS = {
  create: CreateCommand,
  update: UpdateCommand,
  getDetails: GetDetails,
}

class Domain extends BaseCommand {
  constructor(props) {
    super(props, COMMANDS)
  }
}

module.exports = Domain
