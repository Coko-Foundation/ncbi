const { Book, BookComponentVersion } = require('@pubsweet/models')
const BaseCommand = require('../baseCommand')

const {
  CreateCommand,
  UpdateCommand,
  NewVersion,
  IncreaseFileVersion,
  OverwriteComponent,
  SubmitComponent,
} = require('./commands')

const COMMANDS = {
  create: CreateCommand,
  update: UpdateCommand,
  newVersion: NewVersion,
  increaseFileVersion: IncreaseFileVersion,
  overwriteComponent: OverwriteComponent,
  submitComponent: SubmitComponent,
}

class Chapter extends BaseCommand {
  constructor(props) {
    super(props, COMMANDS)
  }

  static async createVersion(data) {
    let bookComponents = []

    bookComponents = await Book.getBookComponentsByVersion(
      data.bookId,
      data.versionName,
    )

    const bookComponent = data.isWholeBook
      ? bookComponents[0]
      : (bookComponents || []).find(
          bc =>
            bc.metadata.filename.replace(/\.[^/.]+$/, '') ===
            data.filename.replace(/\.[^/.]+$/, ''),
        )

    const createdBookComponent = { data: {}, action: '' }

    if (bookComponent) {
      // check for whole book if exists any file
      let bookComponentVersions = await BookComponentVersion.query().where({
        bookComponentId: bookComponent.bookComponentVersionId,
      })

      bookComponentVersions = bookComponentVersions.find(
        bc =>
          (bc.metadata.filename || '').replace(/\.[^/.]+$/, '') ===
            data.filename.replace(/\.[^/.]+$/, '') &&
          bc.status === 'new-upload',
      )

      if (bookComponentVersions) {
        const chapter = new Chapter({
          bookComponent,
          fileId: data.fileId,
          filename: data.filename,
        })

        createdBookComponent.data = await chapter.executeCommand(
          'overwriteComponent',
        )

        createdBookComponent.action = 'overwriteComponent'
      } else {
        const chapter = new Chapter({
          ...bookComponent,
          ownerId: data.ownerId,
          metadata: {
            ...bookComponent.metadata,
            fileId: data.fileId,
            filename: data.filename,
          },
          files: data.files || null,
          isWholeBook: data.isWholeBook,
        })

        createdBookComponent.data = await chapter.executeCommand(
          'increaseFileVersion',
        )

        createdBookComponent.action = 'increaseFileVersion'
      }
    } else {
      const chapter = new Chapter(data)
      createdBookComponent.data = await chapter.executeCommand('create')
      createdBookComponent.action = 'create'
    }

    return createdBookComponent
  }
}

module.exports = Chapter
