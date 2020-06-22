/* eslint-disable camelcase */
/* eslint-disable no-param-reassign */
/* eslint-disable no-return-await */

const omit = require('lodash/omit')
const { model: BookComponent } = require('ncbi-data-model/src/bookComponent')
const { model: FileVersion } = require('ncbi-data-model/src/fileVersion')

const { model: File } = require('ncbi-data-model/src/file')
const BookPart = require('../xmlBaseModel/bookPart')

class BookComponentService {
  constructor(data) {
    this.baseModel = new BookComponent(data)
  }

  get model() {
    return this.baseModel
  }

  static async getBookComponent(data) {
    const book = await BookComponent.query().findOne(data)

    const bookService = new BookComponentService(book)
    return bookService
  }

  static async createFromXML(data) {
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
      console.log(error)
      bookObject = Object.assign(data, { title: convertedFile[0].name })
    }

    console.log(bookObject)
    const bookComponent = new BookComponent(bookObject)
    const savedBookComponent = await bookComponent.save()

    /* Create First FileVersion */
    const fileVersion = new FileVersion(
      Object.assign({}, omit(bookObject, ['componentType', 'parentId']), {
        bookComponentId: savedBookComponent.id,
      }),
    )
    await fileVersion.save()
    return savedBookComponent
  }
}

module.exports = BookComponentService
