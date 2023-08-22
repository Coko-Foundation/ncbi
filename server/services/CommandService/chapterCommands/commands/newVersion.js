const omit = require('lodash/omit')
const pick = require('lodash/pick')
const uuid = require('uuid')

const {
  BookComponent,
  Channel,
  Book,
  Errors,
  NcbiNotificationMessage,
  FileVersion,
  Issue,
} = require('@pubsweet/models')

const {
  logger: { getRawLogger },
} = require('@coko/server')

const logger = getRawLogger()

const { getNewAlias } = require('../../../../_helpers')

class NewVersionCommand {
  constructor({ bookComponent, ownerId, transaction }) {
    this.data = bookComponent
    this.currentOwnerId = ownerId
    this.transaction = transaction
  }

  async validate() {
    const book = await Book.query(this.transaction).findOne({
      id: this.data.bookId,
    })

    if (!book.settings.multiplePublishedVersions)
      throw new Error(
        `Validation Failure for command: ${this.title()}. Could not find a book with the id: ${
          this.data.bookId
        }`,
      )

    return book.settings.multiplePublishedVersions
  }

  // eslint-disable-next-line class-methods-use-this
  title() {
    return 'Chapter New Version Command'
  }

  async run() {
    const { bookComponentVersionId, versionName, publishedDate } = this.data

    const bookComponent = new BookComponent({
      ...this.data,
      versionName: (Number.parseInt(this.data.versionName, 10) + 1).toString(),
      status: 'new-version',
      publishedDate: null,
      parentId: null,
      metadata: {
        ...this.data.metadata,
        url: null,
      },
      bookComponentVersionId: uuid.v4(),
      alias: await getNewAlias({ from: this.data.alias }),
    })

    const newVersion = await bookComponent.save(this.transaction)

    const clonedComponent = new BookComponent(
      Object.assign(omit(this.data, ['id', 'alias']), {
        bookComponentVersionId,
        parentId: this.data.id,
        publishedDate: new Date(publishedDate).toISOString(),
        status: 'published',
        versionName,
      }),
    )

    const savedPreviousComponent = await clonedComponent.save(this.transaction)

    await FileVersion.query(this.transaction)
      .patch({ bookComponentId: savedPreviousComponent.id })
      .where('bookComponentId', this.data.id)

    await NcbiNotificationMessage.query(this.transaction)
      .patch({ objectId: savedPreviousComponent.id })
      .andWhere('objectId', this.data.id)

    await Issue.query(this.transaction)
      .patch({ objectId: savedPreviousComponent.id })
      .andWhere('objectId', this.data.id)

    await Errors.query(this.transaction)
      .patch({ objectId: savedPreviousComponent.id })
      .andWhere('objectId', this.data.id)

    await Channel.query(this.transaction).upsertGraphAndFetch(
      {
        objectId: newVersion.id,
        members: [{ user: { id: this.data.ownerId } }],
        topic: 'feedback-channel',
      },
      { relate: true },
    )

    await Channel.query(this.transaction).upsertGraphAndFetch(
      {
        objectId: newVersion.id,
        members: [{ user: { id: this.data.ownerId } }],
        topic: 'error-channel',
      },
      { relate: true },
    )

    // Copy supplementary files to new Version
    const supplementaryFiles = await BookComponent.latestComponentFiles(
      savedPreviousComponent,
      'supplement',
      this.transaction,
    )

    await BookComponent.relatedQuery('files', this.transaction)
      .for(newVersion)
      .insert(
        supplementaryFiles.map(sf =>
          pick(
            {
              ...sf,
              ownerId: this.currentOwnerId,
              copied: true,
              versionName: '1',
            },
            [
              'type',
              'fileId',
              'parentId',
              'category',
              'tag',
              'versionName',
              'ownerId',
              'copied',
            ],
          ),
        ),
      )

    const book = await Book.query(this.transaction).findOne({
      id: this.data.bookId,
    })

    await book.updateStatus(this.transaction)

    logger.info(
      `New Version of Chapter with id: ${newVersion.id}, ${newVersion.alias}, ${newVersion.domain} is Created. with Version: ${newVersion.versionName}`,
    )

    return newVersion
  }
}

module.exports = NewVersionCommand
