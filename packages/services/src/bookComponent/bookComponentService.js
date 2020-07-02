/* eslint-disable camelcase */
/* eslint-disable no-param-reassign */
/* eslint-disable no-return-await */

const omit = require('lodash/omit')
const { model: BookComponent } = require('ncbi-data-model/src/bookComponent')
const { model: FileVersion } = require('ncbi-data-model/src/fileVersion')
const { model: Division } = require('ncbi-data-model/src/division')
const TeamService = require('../team/teamService')

const { model: File } = require('ncbi-data-model/src/file')
const BookPart = require('../xmlBaseModel/bookPart')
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

  async save() {
    return await this.baseModel.save()
  }

  async getTeams() {
    this.teams = await TeamService.findByObject({
      object_id: this.baseModel.id,
      object_type: 'bookComponent',
    })
    return this.teams
  }

  async latestFileVersion() {
    const allFileVersions = await FileVersion.query()
      .where({
        bookComponentId: this.model.id,
      })
      .orderBy('versionName', 'desc')

    let fileVersion = await File.query()
      .select('id', 'created', 'name', 'category')
      .whereIn('id', allFileVersions[0].files)
      .andWhere(querybuilder => {
        querybuilder
          .where('category', 'source')
          .orWhere('category', 'converted')
      })

    fileVersion = Object.assign(
      {},
      ...fileVersion.map(item => ({
        [item.category]: item,
        versionName: allFileVersions[0].versionName,
      })),
    )
    return fileVersion
  }

  static async getBookComponent(data) {
    const book = await BookComponent.query().findOne(data)

    const bookService = new BookComponentService(book)
    return bookService
  }

  static async create(data, userId) {
    const bookComponentService = new BookComponentService(data)
    const savedBookComponent = await bookComponentService.save()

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

    return savedBookComponent
  }

  async newPublishedVersion() {
    const clonedBookComponent = new BookComponent(
      Object.assign({}, omit(this.model, ['id']), {
        parentId: this.model.id,
        status: 'preview',
        versionName: (parseInt(this.model.versionName, 10) + 1).toString(),
      }),
    )

    const newBookComponent = await clonedBookComponent.save()

    const updatedBookComponent = await BookComponent.query()
      .patch({
        isPublished: true,
        status: 'published',
      })
      .findOne({ id: this.model.id, status: 'pre-published' })
      .returning('*')

    const latestFileVersion = await FileVersion.query()
      .findOne({ bookComponentId: this.model.id })
      .orderBy('versionName', 'desc')

    const updatedFileVersion = await FileVersion.query()
      .patch({ isPublished: true })
      .findOne({ id: latestFileVersion.id })
      .returning('*')

    /* update Divisions */
    const divisions = await Division.query().where({
      bookId: this.model.bookId,
    })

    divisions.forEach(async division => {
      const position = division.bookComponents.findIndex(
        bc => bc === this.model.id,
      )

      if (position) {
        division.bookComponents[position] = newBookComponent.id
        await Division.query()
          .patch({ bookComponents: division.bookComponents })
          .findOne({ id: division.id })
          .debug()
      }
    })

    return {
      newBookComponent,
      updatedBookComponent,
      updatedFileVersion,
    }
  }

  static async createFromXML(data, userId) {
    const convertedFile = await File.query()
      .whereIn('id', data.files)
      .andWhere('category', 'converted')

    let bookObject = {}
    try {
      const {
        metadata: {
          abstract,
          title,
          date_created,
          date_updated,
          ...restMetadata
        },
        id,
        type,
      } = new BookPart(convertedFile[0].source)

      bookObject = Object.assign(
        data,
        { abstract, componentType: type, title },
        {
          metadata: {
            ...restMetadata,
            book_component_id: id,
            date_created: await date_created,
            date_updated: await date_updated,
          },
        },
      )
    } catch (error) {
      bookObject = Object.assign(data, { title: convertedFile[0].name })
    }

    const savedBookComponent = await BookComponentService.create(
      bookObject,
      userId,
    )

    /* Create First FileVersion */
    const fileVersion = new FileVersion(
      Object.assign({}, omit(bookObject, ['componentType', 'parentId']), {
        bookComponentId: savedBookComponent.id,
      }),
    )
    await fileVersion.save()
    return savedBookComponent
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
