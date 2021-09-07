const BaseCommand = require('../baseCommand')

const {
  CreateCommand,
  CreateCollectionCommand,
  UpdateCommand,
  UpdateCollectionCommand,
  GetDetails,
  SendTocPMC,
} = require('./commands')

const COMMANDS = {
  create: CreateCommand,
  createCollection: CreateCollectionCommand,
  update: UpdateCommand,
  updateCollection: UpdateCollectionCommand,
  getDetails: GetDetails,
  sendTocPMC: SendTocPMC,
}

class Domain extends BaseCommand {
  constructor(props) {
    super(props, COMMANDS)
  }
}

module.exports = Domain
