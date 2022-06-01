const BaseCommand = require('../baseCommand')

const {
  CreateCommand,
  CreateCollectionCommand,
  CreateDomainTemplate,
  GetDetails,
  SendTocPMC,
  UpdateCollectionCommand,
  UpdateCommand,
  UpdateDomainTemplate,
  NewVersion,
} = require('./commands')

const COMMANDS = {
  create: CreateCommand,
  createCollection: CreateCollectionCommand,
  createDomainTemplate: CreateDomainTemplate,
  getDetails: GetDetails,
  sendTocPMC: SendTocPMC,
  updateCollection: UpdateCollectionCommand,
  update: UpdateCommand,
  updateDomainTemplate: UpdateDomainTemplate,
  newVersion: NewVersion,
}

class Domain extends BaseCommand {
  constructor(props) {
    super(props, COMMANDS)
  }
}

module.exports = Domain
