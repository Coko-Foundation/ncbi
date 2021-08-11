const BaseCommand = require('../baseCommand')

const {
  CreateCommand,
  UpdateCommand,
  GetDetails,
  SendTocPMC,
} = require('./commands')

const COMMANDS = {
  create: CreateCommand,
  update: UpdateCommand,
  getDetails: GetDetails,
  sendTocPMC: SendTocPMC,
}

class Domain extends BaseCommand {
  constructor(props) {
    super(props, COMMANDS)
  }
}

module.exports = Domain
