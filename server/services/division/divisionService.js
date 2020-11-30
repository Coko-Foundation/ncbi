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
    bookComponent.map(async bc => {
      const divisions = await Division.query().where({ bookId: bc.bookId })

      await Promise.all(
        divisions.map(async division => {
          return division.bookComponents.indexOf(bc.id) >= 0
            ? await Division.query()
                .patch({
                  bookComponents: division.bookComponents.filter(
                    dbc => dbc !== bc.id,
                  ),
                })
                .findOne({ id: division.id })
            : Promise.resolve()
        }),
      )

      const foundBookComponent = (
        await BookComponent.query().where({ bookId: bc.bookId })
      ).find(bcf => bcf.bookComponents.indexOf(bookComponent.id) >= 0)

      if (foundBookComponent) {
        foundBookComponent.bookComponents = foundBookComponent.bookComponents.filter(
          dbc => dbc !== bc.id,
        )

        await BookComponent.query()
          .patch({ bookComponents: foundBookComponent.bookComponents })
          .findOne({ id: foundBookComponent.id })
      }
    })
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
