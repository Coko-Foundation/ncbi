const pick = require('lodash/pick')
const FileType = require('file-type')

const {
  BookComponent,
  Channel,
  Division,
  TeamMember,
  Team,
  Book,
  File,
} = require('@pubsweet/models')

const VendorMeta = require('../../../xmlBaseModel/builder/vendorMeta')

const DivisionService = require('../../../division/divisionService')

class CreateCommand {
  constructor(data) {
    this.data = {
      ...pick(data, ['bookId', 'ownerId', 'componentType']),
      metadata: { ...pick(data, ['fileId', 'filename']) },
      versionName: data.versionName || '1',
      status: 'new-upload',
      title: 'Untitled',
    }

    this.files = data.files || [
      {
        bookComponentId: null,
        category: data.category || 'source',
        ownerId: data.ownerId,
        id: data.fileId,
        name: data.filename,
      },
    ]

    this.transaction = data.transaction
  }

  // eslint-disable-next-line class-methods-use-this
  title() {
    return 'Chapter Create Command'
  }

  async run() {
    const division = await Division.query(this.transaction).findOne({
      bookId: this.data.bookId,
      label: 'body',
    })

    const createdBookComponent = await BookComponent.query(
      this.transaction,
    ).insertAndFetch({
      ...this.data,
      divisionId: division.id,
    })

    await this.updateDivision(createdBookComponent)

    const book = await Book.query(this.transaction).findOne({
      id: this.data.bookId,
    })

    if (book.workflow === 'pdf')
      await this.createVendorMetaFile(
        book.settings.chapterIndependently,
        book.settings.chapterIndependently
          ? createdBookComponent.alias
          : book.alias,
      )

    if (this.files.length > 0) {
      this.files.forEach(async f => {
        await createdBookComponent.addFile(
          { ...f, bookComponentId: createdBookComponent.id },
          f.category,
          'new-upload',
          this.transaction,
        )
      })
    }

    if (this.data.componentType === 'part')
      return { model: createdBookComponent }

    const bookComponentInstance = new BookComponent(createdBookComponent)
    await this.addUserToTeams(bookComponentInstance)

    await this.createChannels(createdBookComponent)

    await book.updateStatus(this.transaction)

    return createdBookComponent
  }

  async createVendorMetaFile(chapterIndependently, alias) {
    const vendorMeta = new VendorMeta({
      submissionType: chapterIndependently ? 'chapter' : 'book',
      bcmsId: `bcms${alias}`,
    })

    const vendorMetadata = Buffer.from(vendorMeta.build())

    const { id, name } = await File.query(this.transaction)
      .insert({
        category: 'support',
        mimeType:
          ((await FileType.fromBuffer(vendorMetadata)) || {}).mime ||
          `application/xml`,
        name: 'vendor-meta.xml',
        source: vendorMetadata,
      })
      .returning('*')

    this.files.push({
      bookComponentId: null,
      category: 'support',
      ownerId: this.data.ownerId,
      id,
      name,
    })
  }

  // eslint-disable-next-line class-methods-use-this
  async updateDivision(bc) {
    const divisionService = await DivisionService.getDivision(
      {
        bookId: bc.bookId,
        label: 'body',
      },
      this.transaction,
    )

    const addedToDivision = await divisionService.addBookComponents([bc])

    return addedToDivision
  }

  async addUserToTeams(bookComponentInstance) {
    const teams = await bookComponentInstance.createTeams(this.transaction)

    const bookAuthorTeam = await Team.query(this.transaction).findOne({
      objectId: bookComponentInstance.bookId,
      objectType: 'book',
      role: 'author',
    })

    let bookAuthor = null

    if (this.data.ownerId) {
      bookAuthor = await TeamMember.query(this.transaction).findOne({
        teamId: bookAuthorTeam.id,
        userId: this.data.ownerId,
      })
    }

    if (bookAuthor) {
      /* find Author Team and assigning current user to the created BookComponent */
      const team = teams.find(tm => tm.role === 'author')

      await TeamMember.query(this.transaction).insert({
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

    const feedbackPanel = await Channel.query(
      this.transaction,
    ).upsertGraphAndFetch(
      {
        bookComponentId: createdBookComponent.id,
        members,
        topic: 'feedback-channel',
      },
      { relate: true },
    )

    const errorChannel = await Channel.query(
      this.transaction,
    ).upsertGraphAndFetch(
      {
        bookComponentId: createdBookComponent.id,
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
