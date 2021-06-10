const pick = require('lodash/pick')

const {
  BookComponent,
  BookComponentVersion,
  Channel,
  Division,
  TeamMember,
  Team,
  Book,
} = require('@pubsweet/models')

const DivisionService = require('../../../division/divisionService')

class CreateCommand {
  constructor(data) {
    this.data = {
      ...pick(data, ['bookId', 'ownerId', 'componentType']),
      metadata: { ...pick(data, ['fileId', 'filename']) },
      versionName: data.versionName || '1',
      status: data.status || 'new-upload',
      title: 'Untitled',
    }

    this.files = data.files || [
      {
        bookComponentId: null,
        category: 'source',
        ownerId: data.ownerId,
        id: data.fileId,
        name: data.filename,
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

    if (this.files.length > 0) {
      await this.createFileVersion(createdBookComponent)
    }

    if (this.data.componentType === 'part')
      return { model: createdBookComponent }

    const bookComponentInstance = new BookComponent(createdBookComponent)

    await this.addUserToTeams(bookComponentInstance)

    await this.createChannels(createdBookComponent)

    const book = await Book.query().findOne({ id: this.data.bookId })
    await book.updateStatus()

    return createdBookComponent
  }

  async createFileVersion(data = {}) {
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
      this.files.forEach(async f => {
        await bookComponentVersion.addFile(
          { ...f, bookComponentId: data.id },
          f.category,
          'new-upload',
        )
      })
    }

    return bookComponentVersions
  }

  // eslint-disable-next-line class-methods-use-this
  async updateDivision(bc) {
    const divisionService = await DivisionService.getDivision({
      bookId: bc.bookId,
      label: 'body',
    })

    const addedToDivision = await divisionService.addBookComponents([bc])

    return addedToDivision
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

    return teams
  }

  async createChannels(createdBookComponent) {
    const members = this.data.ownerId
      ? [{ user: { id: this.data.ownerId } }]
      : []

    const feedbackPanel = await Channel.query().upsertGraphAndFetch(
      {
        bookComponentVersionId: createdBookComponent.bookComponentVersionId,
        members,
        topic: 'feedback-channel',
      },
      { relate: true },
    )

    const errorChannel = await Channel.query().upsertGraphAndFetch(
      {
        bookComponentVersionId: createdBookComponent.bookComponentVersionId,
        members,
        topic: 'error-channel',
      },
      { relate: true },
    )

    const allChannels = await Promise.all([feedbackPanel, errorChannel])

    return allChannels
  }
}

module.exports = CreateCommand
