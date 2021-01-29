const pick = require('lodash/pick')

const {
  BookComponent,
  BookComponentVersion,
  Channel,
  Division,
  TeamMember,
} = require('@pubsweet/models')

const DivisionService = require('../../division/divisionService')

class CreateCommand {
  constructor(data) {
    this.data = {
      ...pick(data, ['bookId', 'ownerId', 'componentType']),
      metadata: { ...pick(data, ['fileId', 'filename']) },
      status: 'converting',
      title: 'Untitled',
    }

    this.files = [
      {
        bookComponentId: null,
        category: 'source',
        ownerId: data.ownerId,
        fileId: data.fileId,
      },
    ]
  }

  async run() {
    const division = await Division.query().findOne({
      bookId: this.data.bookId,
      label: 'body',
    })

    const bookComponent = new BookComponent({
      ...this.data,
      divisionId: division.id,
    })

    const createdBookComponent = await bookComponent.save()

    await this.updateDivision(createdBookComponent)

    await this.createFileVersion(createdBookComponent)

    if (this.data.componentType === 'part')
      return { model: createdBookComponent }

    const bookComponentInstance = new BookComponent(createdBookComponent)

    const teams = await bookComponentInstance.createTeams()

    /* find Author Team and assigning current user to the created BookComponent */
    const team = teams.find(tm => tm.role === 'author')

    await TeamMember.query().insert({
      status: 'enabled',
      teamId: team.id,
      userId: this.data.ownerId,
    })

    await Channel.query().upsertGraphAndFetch(
      {
        bookComponentVersionId: createdBookComponent.bookComponentVersionId,
        members: [{ user: { id: this.data.ownerId } }],
        topic: 'feedback-channel',
      },
      { relate: true },
    )

    await Channel.query().upsertGraphAndFetch(
      {
        bookComponentVersionId: createdBookComponent.bookComponentVersionId,
        members: [{ user: { id: this.data.ownerId } }],
        topic: 'error-channel',
      },
      { relate: true },
    )

    return createdBookComponent
  }

  async createFileVersion(data = []) {
    const bookComponentLatestVersion = await BookComponentVersion.query()
      .findOne({
        bookComponentId: data.bookComponentVersionId,
      })
      .orderBy('created', 'desc')

    const versionName = bookComponentLatestVersion
      ? (
          Number.parseInt(bookComponentLatestVersion.versionName, 10) + 1
        ).toString()
      : '1'

    const bookComponentVersion = new BookComponentVersion({
      ...pick(data, [
        'ownerId',
        'bookId',
        'title',
        'status',
        'metadata',
        'abstract',
      ]),
      versionName,
      bookComponentId: data.bookComponentVersionId,
    })

    const bookComponentVersions = await bookComponentVersion.save()

    if (this.files.length > 0) {
      await BookComponentVersion.relatedQuery('files')
        .for(bookComponentVersions)
        .insert(this.files)
    }
  }

  // eslint-disable-next-line class-methods-use-this
  async updateDivision(bc) {
    const divisionService = await DivisionService.getDivision({
      bookId: bc.bookId,
      label: 'body',
    })

    await divisionService.addBookComponents([bc])
  }
}

module.exports = CreateCommand
