const omit = require('lodash/omit')
const uuid = require('uuid')

const {
  BookComponent,
  Channel,
  Book,
  NcbiNotificationMessage,
  BookComponentFile,
  Issue,
} = require('@pubsweet/models')

class NewVersionCommand {
  constructor({ bookComponent, ownerId }) {
    this.data = bookComponent
    this.currentOwnerId = ownerId
  }

  async validate() {
    const book = await Book.query().findOne({ id: this.data.bookId })
    return book.settings.multiplePublishedVersions
  }

  // eslint-disable-next-line class-methods-use-this
  title() {
    return 'Chapter NewVersion Command'
  }

  async run() {
    const { bookComponentVersionId, versionName } = this.data

    const trx = await BookComponent.startTransaction()

    const bookComponent = new BookComponent({
      ...this.data,
      versionName: (Number.parseInt(this.data.versionName, 10) + 1).toString(),
      status: 'newVersion',
      publishedDate: null,
      parentId: null,
      bookComponentVersionId: uuid.v4(),
    })

    const newVersion = await bookComponent.save(trx)

    const clonedComponent = new BookComponent(
      Object.assign(omit(this.data, ['id', 'alias']), {
        bookComponentVersionId,
        parentId: this.data.id,
        publishedDate: new Date().toISOString(),
        status: 'published',
        versionName,
      }),
    )

    const savedPreviousComponent = await clonedComponent.save(trx)

    await BookComponentFile.query(trx)
      .patch({ bookComponentId: savedPreviousComponent.id })
      .whereNot({ category: 'supplement' })
      .andWhere('bookComponentId', this.data.id)

    await NcbiNotificationMessage.query(trx)
      .patch({ bookComponentId: savedPreviousComponent.id })
      .andWhere('bookComponentId', this.data.id)

    await Issue.query(trx)
      .patch({ bookComponentId: savedPreviousComponent.id })
      .andWhere('bookComponentId', this.data.id)

    await Channel.query(trx).upsertGraphAndFetch(
      {
        bookComponentId: newVersion.id,
        members: [{ user: { id: this.data.ownerId } }],
        topic: 'feedback-channel',
      },
      { relate: true },
    )

    await Channel.query(trx).upsertGraphAndFetch(
      {
        bookComponentId: newVersion.id,
        members: [{ user: { id: this.data.ownerId } }],
        topic: 'error-channel',
      },
      { relate: true },
    )

    await trx.commit()

    // Copy supplementary files to new Version
    const supplementaryFiles = await BookComponentFile.query()
      .select(['type', 'fileId', 'parentId', 'category', 'tag', 'versionName'])
      .where({
        category: 'supplement',
        bookComponentId: this.data.id,
      })

    await BookComponent.relatedQuery('files')
      .for(savedPreviousComponent)
      .insert(
        supplementaryFiles.map(sf => ({ ...sf, ownerId: this.currentOwnerId })),
      )

    const book = await Book.query().findOne({ id: this.data.bookId })
    await book.updateStatus()

    return newVersion
  }
}

module.exports = NewVersionCommand
