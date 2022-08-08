const { Book, FileVersion } = require('@pubsweet/models')
const BaseCommand = require('../baseCommand')

const FileService = require('../../file/fileService')

const VendorMeta = require('../../xmlBaseModel/builder/vendorMeta')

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
  UpdateStatus,
  IncreaseFileVersion,
  OverwriteComponent,
  PublishComponent,
  IngestToPMC,
  SubmitComponent,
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
  updateStatus: UpdateStatus,
  increaseFileVersion: IncreaseFileVersion,
  overwriteComponent: OverwriteComponent,
  publishComponent: PublishComponent,
  ingestToPMC: IngestToPMC,
  submitComponent: SubmitComponent,
}

class Domain extends BaseCommand {
  constructor(props) {
    super(props, COMMANDS)
  }

  static async createVersion(data) {
    const book = await Book.query(data.transaction).findOne({
      id: data.bookId,
    })

    const bookFilesExist = await FileVersion.query(data.transaction)
      .select(['*'])
      .distinctOn('file_versions.parent_id')
      .joinEager('file')
      .where({
        bookId: data.bookId,
        'file_versions.category': data.category,
      })

    const createdBookComponent = { data: {}, action: '' }

    if (bookFilesExist.length > 0) {
      const latestBookFile = await FileVersion.query(data.transaction)
        .select(['*'])
        .distinctOn('file_versions.parent_id')
        .joinEager('file')
        .where({
          bookId: data.bookId,
          status: 'new-upload',
          'file_versions.category': data.category,
        })
        .andWhere(builder => {
          builder.where(
            'name',
            'like',
            `${data.filename.replace(/\.[^/.]+$/, '')}.%`,
          )
        })
        .orderByRaw(
          '"file_versions"."parent_id" , "file_versions"."created" desc',
        )

      if (latestBookFile.length > 0) {
        const bookDomain = new Domain({
          latestBookFile,
          object: book,
          fileId: data.fileId,
          filename: data.filename,
          ownerId: data.ownerId,
          transaction: data.transaction,
        })

        createdBookComponent.data = await bookDomain.executeCommand(
          'overwriteComponent',
        )

        createdBookComponent.action = 'overwriteComponent'
      } else {
        const domain = new Domain({
          ...book,
          ownerId: data.ownerId,
          currentUser: data.ownerId,
          metadata: {
            ...book.metadata,
            fileId: data.fileId,
            filename: data.filename,
          },
          files: data.files || null,
          transaction: data.transaction,
          category: data.category || 'source',
        })

        createdBookComponent.data = await domain.executeCommand(
          'increaseFileVersion',
        )

        createdBookComponent.action = 'increaseFileVersion'
      }

      return createdBookComponent
    }

    // eslint-disable-next-line no-param-reassign
    data.files = data.files || [
      {
        bookId: data.bookId,
        category: data.category || 'source',
        ownerId: data.ownerId,
        id: data.fileId,
        name: data.filename,
      },
    ]

    if (book.workflow === 'pdf') {
      const vendorMeta = new VendorMeta({
        submissionType: 'book',
        bcmsId: `bcms${book.alias}`,
      })

      const { id, name } = await FileService.write({
        filename: 'vendor-meta.xml',
        category: 'support',
        content: vendorMeta.build(),
      })

      data.files.push({
        bookComponentId: null,
        category: 'support',
        ownerId: data.ownerId,
        id,
        name,
      })
    }

    if (data.files.length > 0) {
      data.files.forEach(async f => {
        await book.addFile(f, f.category, 'new-upload', data.transaction)
      })
    }

    await book.$query(this.transaction).patch({ status: 'new-upload' })

    createdBookComponent.data = book
    createdBookComponent.action = 'create'
    return createdBookComponent
  }
}

module.exports = Domain
