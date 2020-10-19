/* eslint-disable no-return-await */
const { model: Division } = require('ncbi-data-model/src/division')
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

  async addBookComponents(bookComponent) {
    bookComponent.forEach(bc => {
      if (bc.componentType === 'part') {
        this.baseModel.bookComponents.unshift([bc.model.id])
      } else {
        this.baseModel.bookComponents.push(bc.model.id)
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
