const BaseCommand = require('../baseCommand')

const {
  CreateCommand,
  CreateCollectionCommand,
  CreateDomainTemplate,
  CopyCollectionMetadataToBook,
  GetDetails,
  SendTocPMC,
  UpdateCollectionCommand,
  UpdateCommand,
  UpdateDomainTemplate,
} = require('./commands')

const COMMANDS = {
  create: CreateCommand,
  createCollection: CreateCollectionCommand,
  createDomainTemplate: CreateDomainTemplate,
  copyCollectionMetadataToBook: CopyCollectionMetadataToBook,
  getDetails: GetDetails,
  sendTocPMC: SendTocPMC,
  updateCollection: UpdateCollectionCommand,
  update: UpdateCommand,
  updateDomainTemplate: UpdateDomainTemplate,
}

class Domain extends BaseCommand {
  constructor(props) {
    super(props, COMMANDS)
  }
}

module.exports = Domain
