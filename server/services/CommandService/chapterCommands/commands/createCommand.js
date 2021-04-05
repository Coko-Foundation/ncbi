const pick = require('lodash/pick')

const {
  BookComponent,
  BookComponentVersion,
  Channel,
  Division,
  TeamMember,
  Team,
} = require('@pubsweet/models')

const DivisionService = require('../../../division/divisionService')

class CreateCommand {
  constructor(data) {
    this.data = {
      ...pick(data, ['bookId', 'ownerId', 'componentType']),
      metadata: { ...pick(data, ['fileId', 'filename']) },
      status: 'converting',
      title: 'Untitled',
    }

    this.files = this.data.files || [
      {
        bookComponentId: null,
        category: 'source',
        ownerId: data.ownerId,
        fileId: data.fileId,
      },
    ]
  }

  // eslint-disable-next-line class-methods-use-this
  title() {
    return 'Chapter Create Command'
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

    await this.addUserToTeams(bookComponentInstance)

    await this.createChannels(createdBookComponent)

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

  async addUserToTeams(bookComponentInstance) {
    const teams = await bookComponentInstance.createTeams()

    const bookAuthorTeam = await Team.query().findOne({
      objectId: bookComponentInstance.bookId,
      objectType: 'book',
      role: 'author',
    })

    let bookAuthor = null

    if (this.data.ownerId) {
      bookAuthor = await TeamMember.query().findOne({
        teamId: bookAuthorTeam.id,
        userId: this.data.ownerId,
      })
    }

    if (bookAuthor) {
      /* find Author Team and assigning current user to the created BookComponent */
      const team = teams.find(tm => tm.role === 'author')

      await TeamMember.query().insert({
        status: 'enabled',
        teamId: team.id,
        userId: this.data.ownerId,
      })
    }
  }

  async createChannels(createdBookComponent) {
    const members = this.data.ownerId
      ? [{ user: { id: this.data.ownerId } }]
      : []

    await Channel.query().upsertGraphAndFetch(
      {
        bookComponentVersionId: createdBookComponent.bookComponentVersionId,
        members,
        topic: 'feedback-channel',
      },
      { relate: true },
    )

    await Channel.query().upsertGraphAndFetch(
      {
        bookComponentVersionId: createdBookComponent.bookComponentVersionId,
        members,
        topic: 'error-channel',
      },
      { relate: true },
    )
  }
}

module.exports = CreateCommand
