/* eslint-disable no-param-reassign */
/* eslint-disable no-return-await */
const { Division, BookComponent } = require('@pubsweet/models')
const BookComponentOrder = require('../bookComponent/bookComponentOrder')

class DivisionService {
  constructor(data) {
    this.baseModel = new Division(data)
  }

  get model() {
    return this.baseModel
  }

  async save(trx) {
    return await this.baseModel.save(trx)
  }

  // eslint-disable-next-line class-methods-use-this
  async findAndRemoveFromDivision(bookComponent) {
    const divisions = await Division.query().where({
      bookId: this.baseModel.bookId,
    })

    const divisionBookComponents = divisions.map(division => {
      division.bookComponents = division.bookComponents.filter(
        bc => !bookComponent.map(bcv => bcv.id).includes(bc),
      )

      return { id: division.id, bookComponents: division.bookComponents }
    })

    await Promise.all(
      divisionBookComponents.map(async division => {
        if (division.id === this.baseModel.id) {
          this.baseModel.bookComponents = division.bookComponents
        }

        return await Division.query()
          .patch({
            bookComponents: division.bookComponents,
          })
          .findOne({ id: division.id })
      }),
    )

    const bookComponents = await BookComponent.query().where({
      bookId: this.baseModel.bookId,
      parentId: null,
    })

    const bookComponentsUpdate = bookComponents
      .map(bc => {
        const total = bc.bookComponents.length

        bc.bookComponents = bc.bookComponents.filter(
          bcf => !bookComponent.map(bcv => bcv.id).includes(bcf),
        )

        if (total === bc.bookComponents.length) return null

        return { id: bc.id, bookComponents: bc.bookComponents }
      })
      .filter(b => b != null)

    await Promise.all(
      bookComponentsUpdate.map(async bcU => {
        return await BookComponent.query()
          .patch({ bookComponents: bcU.bookComponents })
          .findOne({ id: bcU.id })
      }),
    )
  }

  async addBookComponents(bookComponent) {
    await this.findAndRemoveFromDivision(bookComponent)

    bookComponent.forEach(bc => {
      if (bc.componentType === 'part') {
        this.baseModel.bookComponents.unshift([bc.id])
      } else {
        this.baseModel.bookComponents.push(bc.id)
      }
    })

    await BookComponent.query()
      .patch({ divisionId: this.baseModel.id })
      .whereIn(
        'id',
        bookComponent.map(bcv => bcv.id),
      )
      .debug()

    const orderService = new BookComponentOrder(this)
    await orderService.orderBy()
  }

  static async getDivision(data) {
    const division = await Division.query().findOne(data)

    const divisionService = new DivisionService(division)

    return divisionService
  }
}

module.exports = DivisionService
