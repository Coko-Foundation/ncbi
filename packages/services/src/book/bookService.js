/* eslint-disable no-throw-literal */
/* eslint-disable no-param-reassign */
/* eslint-disable no-return-await */
// const config = require('config')
const { model: Book } = require('ncbi-data-model/src/book')
const { model: BookComponent } = require('ncbi-data-model/src/bookComponent')
const TeamService = require('../team/teamService')
const BookComponentService = require('../bookComponent/bookComponentService')

class BookService {
  constructor(data) {
    this.baseModel = new Book(data)
    this.defaultTeams = BookService.Teams()
  }

  async save() {
    return await this.baseModel.save()
  }
  get model() {
    return this.baseModel
  }

  async getTeams(role) {
    this.teams = await TeamService.findByObject({
      object_id: this.baseModel.id,
      object_type: 'book',
      role,
    })

    return this.teams
  }

  async getBookComponentsByDivision() {
    const { divisions } = await this.baseModel.getDivisions().debug()
    this.divisions = divisions
    return Promise.all(
      divisions.map(async division => {
        if (division.bookComponents.length > 0) {
          division.bookComponents = await BookComponent.query()
            .whereIn('id', division.bookComponents)
            .orderByRaw(
              `array_position(array['${division.bookComponents.join(
                "'::uuid,'",
              )}'::uuid], id)`,
            )
        }
        division.bookComponents = await Promise.all(
          (division.bookComponents || []).map(async bookComponent => {
            console.log(division.id, 'test')
            bookComponent.divisionId = division.id

            const bc = await BookComponentService.getBookComponent({
              id: bookComponent.id,
            })
            bookComponent.latestFileVersion = await bc.latestFileVersion()
            return bookComponent
          }),
        )
        return division
      }),
    )
  }

  static async getBook(data) {
    const book = await Book.query().findOne(data)

    const bookService = new BookService(book)
    return bookService
  }

  static Teams() {
    return {
      author: {
        name: 'Author',
      },
      // copyeditor: {
      //   name: 'Copy Editor',
      // },
      editor: {
        name: 'Editor',
      },
      // peerReviewer: {
      //   name: 'Peer Reviewer',
      // },
      Previewer: {
        name: 'Previewer',
      },
    }
  }
}

module.exports = BookService
