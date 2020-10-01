/* eslint-disable consistent-return */
/* eslint-disable camelcase */
/* eslint-disable no-param-reassign */
/* eslint-disable no-return-await */
const omit = require('lodash/omit')
const { model: BookComponent } = require('ncbi-data-model/src/bookComponent')
const BookComponentStatus = require('./bookComponentStatus')
const FileVersionStatus = require('./fileVersionStatus')

const {
  models: [{ model: Channel }],
} = require('ncbi-data-model/src/channel')
const {
  model: BookComponentVersion,
} = require('ncbi-data-model/src/bookComponentVersion')
const TeamService = require('../team/teamService')

const { model: File } = require('ncbi-data-model/src/file')

const {
  models: [, { model: TeamMember }],
} = require('@pubsweet/model-team')

class BookComponentService {
  constructor(data) {
    this.baseModel = new BookComponent(data)
    this.defaultTeams = BookComponentService.Teams()
  }

  get model() {
    return this.baseModel
  }

  async save(trx) {
    return await this.baseModel.save(trx)
  }

  async getTeams() {
    this.teams = await TeamService.findByObject({
      object_id: this.baseModel.id,
      object_type: 'bookComponent',
    })
    return this.teams
  }

  async createVersion(files = []) {
    const bookComponentLatestVersion = await BookComponentVersion.query()
      .findOne({
        bookComponentId: this.model.bookComponentVersionId,
      })
      .orderBy('created', 'desc')
      .debug()

    let bookComponentVersions = bookComponentLatestVersion

    const versionName = bookComponentLatestVersion
      ? (
          Number.parseInt(bookComponentLatestVersion.versionName, 10) + 1
        ).toString()
      : '1'

    const bookComponentVersion = new BookComponentVersion(
      Object.assign(
        { bookComponentId: this.model.bookComponentVersionId, versionName },
        omit(this.model, [
          'id',
          'componentType',
          'parentId',
          'bookComponentVersionId',
          'bookComponents',
          'versionName',
        ]),
      ),
    )
    bookComponentVersions = await bookComponentVersion.save()
    console.log(files)
    if (files.length > 0) {
      await BookComponentVersion.relatedQuery('files')
        .for(bookComponentVersions)
        .insert(files)
        .debug()
    }

    return bookComponentVersions
  }

  async clone(userId) {
    // const {
    //   bookComponentVersionId,
    //   versionName,
    //   isReplacement,
    // } = this.baseModel

    const trx = await BookComponent.startTransaction()

    this.baseModel.versionName = (
      Number.parseInt(this.model.versionName, 10) + 1
    ).toString()
    this.baseModel.status = 'preview'
    this.baseModel.isReplacement = false
    this.baseModel.publishedDate = null
    this.baseModel.parentId = null
    // this.baseModel.bookComponentVersionId = uuid.v4()
    await this.save(trx)

    // const clonedComponent = new BookComponent(
    //   Object.assign(omit(this.model, ['id']), {
    //     bookComponentVersionId,
    //     isReplacement,
    //     parentId: this.model.id,
    //     publishedDate: new Date().toISOString(),
    //     status: 'published',
    //     versionName,
    //   }),
    // )
    // await clonedComponent.save(trx)

    await trx.commit()

    await Channel.query().upsertGraphAndFetch(
      {
        bookComponentVersionId: this.baseModel.bookComponentVersionId,
        members: [{ user: { id: userId } }],
        topic: 'feedback-channel',
      },
      { relate: true },
    )
  }

  static async getBookComponent(data) {
    const bookComponent = await BookComponent.query().findOne(data)

    const bookService = new BookComponentService(bookComponent)
    return bookService
  }

  static async getBookComponentByFilename(data, file) {
    const bookComponents = await BookComponent.query().where(data)
    const bookComponent = (bookComponents || []).find(
      bc =>
        bc.metadata.filename.replace(/\.[^/.]+$/, '') ===
        file.name.replace(/\.[^/.]+$/, ''),
    )

    if (bookComponent) {
      const bookService = new BookComponentService(bookComponent)
      return bookService
    }
    return null
  }

  static async create(data, userId) {
    const bookComponentService = new BookComponentService(omit(data, ['files']))

    const createdBookComponent = await bookComponentService.save()

    if (data.componentType === 'part') return bookComponentService
    const teamServices = await TeamService.create(bookComponentService)

    /* find Author Team and assigning current user to the created BookComponent */
    const teamServiceEditor = teamServices.find(
      teamService => teamService.teamModel.role === 'author',
    )

    await TeamMember.query().insert({
      status: 'enabled',
      teamId: teamServiceEditor.teamModel.id,
      userId,
    })

    await Channel.query().upsertGraphAndFetch(
      {
        bookComponentVersionId: createdBookComponent.bookComponentVersionId,
        members: [{ user: { id: userId } }],
        topic: 'feedback-channel',
      },
      { relate: true },
    )

    return bookComponentService
  }

  async newPublishedVersion(isReplacement, userId) {
    const bookComponentStatus = await BookComponentStatus.startInstance(
      this.model.bookComponentVersionId,
    )
    const bookComponent = await bookComponentStatus.setPublishStatus(
      {
        isReplacement,
        publishedDate: new Date().toISOString(),
        status: 'published',
      },
      userId,
    )

    const fileVersionStatus = await FileVersionStatus.startInstance(
      this.model.bookComponentVersionId,
    )
    fileVersionStatus.setPublishStatus(
      {
        isReplacement,
        publishedDate: new Date().toISOString(),
        status: 'published',
      },
      userId,
    )

    return bookComponent
  }

  static async CreateNewVersion(data) {
    let componentService = null
    const user = data.ownerId

    if (data.id) {
      if (data.publishedDate) {
        await componentService.clone(user)
      } else {
        componentService = new BookComponentService(
          omit(data, ['files', 'bookComponentId']),
        )
        await componentService.save()
      }
    } else {
      componentService = await BookComponentService.create(data, user)
    }

    if (data.files && data.files.length > 0) {
      await componentService.createVersion(data.files || [])
    }

    return componentService
  }

  static async CreateNewVersionTemp(data, user) {
    let componentService = null
    if (data.bookComponentId) {
      componentService = await BookComponentService.getBookComponent({
        bookComponentVersionId: data.bookComponentId,
      })
    } else if (data instanceof BookComponentService) {
      componentService = data
    }

    if (!componentService) {
      const source = data.files.find(f => f.category === 'source')

      const file = await File.query().findOne({ id: source.fileId })
      componentService = await BookComponentService.getBookComponentByFilename(
        { bookId: data.bookId, parentId: null },
        file,
      )
    }

    if (componentService) {
      if (componentService.model.publishedDate) {
        await componentService.clone(user)
      } else {
        componentService = new BookComponentService(
          omit(
            Object.assign(data, {
              id: componentService.model.id,
              versionName: componentService.model.versionName,
            }),
            ['files', 'bookComponentId'],
          ),
        )
        await componentService.save()
      }
    } else {
      componentService = await BookComponentService.create(data, user)
    }

    if (data.files && data.files.length > 0) {
      await componentService.createVersion(data.files || [])
    }

    return componentService
  }

  async latestBookComponentVersion() {
    const bookComponentVersions = await this.baseModel
      .getBookComponentVersions()
      .orderByRaw('file_versions.version_name::int desc')

    const bcVersion = new BookComponentVersion(
      bookComponentVersions.fileVersions[0],
    )

    bcVersion.files = await bcVersion.getFiles()
    return bcVersion
  }

  static Teams() {
    return {
      author: {
        name: 'Author',
      },
      // copyeditor: {
      //   name: 'Copy Editor',
      // },
      // peerReviewer: {
      //   name: 'Peer Reviewer',
      // },
      Previewer: {
        name: 'Previewer',
      },
    }
  }
}

module.exports = BookComponentService
