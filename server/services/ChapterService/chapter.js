const { BookComponent } = require('@pubsweet/models')

const {
  CreateCommand,
  UpdateCommand,
  NewVersion,
  IncreaseFileVersion,
} = require('./commands')

const COMMANDS = {
  create: CreateCommand,
  update: UpdateCommand,
  newVersion: NewVersion,
  increaseFileVersion: IncreaseFileVersion,
}

class Chapter {
  constructor(data) {
    this.data = data
  }

  async executeCommand(command) {
    try {
      const commandEntity = new COMMANDS[command](this.data)
      const response = await commandEntity.run()

      return response
    } catch (e) {
      const message = `There was an error at Command: ${command} :${e}`
      throw message
    }
  }

  static async createVersion(data) {
    const bookComponents = await BookComponent.query().where({
      bookId: data.bookId,
      parentId: null,
    })

    const bookComponent = (bookComponents || []).find(
      bc =>
        bc.metadata.filename.replace(/\.[^/.]+$/, '') ===
        data.filename.replace(/\.[^/.]+$/, ''),
    )

    const createdBookComponent = { data: {}, action: '' }

    if (bookComponent) {
      const chapter = new Chapter({
        ...bookComponent,
        ownerId: data.ownerId,
        metadata: {
          ...bookComponent.metadata,
          fileId: data.fileId,
          filename: data.filename,
        },
      })

      if (bookComponent.publishedDate) {
        const newVersion = await chapter.executeCommand('newVersion')

        // set new data for next command to create the file Version
        chapter.data = newVersion
      }

      createdBookComponent.data = await chapter.executeCommand(
        'increaseFileVersion',
      )

      createdBookComponent.action = 'increaseFileVersion'
    } else {
      const chapter = new Chapter(data)
      createdBookComponent.data = await chapter.executeCommand('create')
      createdBookComponent.action = 'create'
    }

    return createdBookComponent
  }
}

module.exports = Chapter
