const omit = require('lodash/omit')
const uuid = require('uuid')

const { BookComponent, Channel } = require('@pubsweet/models')

class NewVersionCommand {
  constructor(data) {
    this.data = data
  }

  async run() {
    const { bookComponentVersionId, versionName, isReplacement } = this.data

    const trx = await BookComponent.startTransaction()

    const bookComponent = new BookComponent({
      ...this.data,
      versionName: (Number.parseInt(this.data.versionName, 10) + 1).toString(),
      status: 'newVersion',
      isReplacement: false,
      publishedDate: null,
      parentId: null,
      bookComponentVersionId: uuid.v4(),
    })

    const newVersion = await bookComponent.save(trx)

    const clonedComponent = new BookComponent(
      Object.assign(omit(this.data, ['id']), {
        bookComponentVersionId,
        isReplacement,
        parentId: this.data.id,
        publishedDate: new Date().toISOString(),
        status: 'published',
        versionName,
      }),
    )

    await clonedComponent.save(trx)

    await trx.commit()

    await Channel.query().upsertGraphAndFetch(
      {
        bookComponentVersionId: newVersion.bookComponentVersionId,
        members: [{ user: { id: this.data.ownerId } }],
        topic: 'feedback-channel',
      },
      { relate: true },
    )

    await Channel.query().upsertGraphAndFetch(
      {
        bookComponentVersionId: newVersion.bookComponentVersionId,
        members: [{ user: { id: this.data.ownerId } }],
        topic: 'error-channel',
      },
      { relate: true },
    )

    return newVersion
  }
}

module.exports = NewVersionCommand
