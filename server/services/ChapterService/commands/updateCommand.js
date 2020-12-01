const omit = require('lodash/omit')

const {
  BookComponent,
  BookComponentVersion,
  Division,
} = require('@pubsweet/models')

const DivisionService = require('../../division/divisionService')

class UpdateCommand {
  constructor(data) {
    this.data = omit(data, ['files'])
    this.files = data.files
  }

  async run() {
    const { status, componentType } = await BookComponent.query().findOne({
      id: this.data.id,
    })

    let needsUpdate = false
    Object.keys(BookComponent.typesPerDivision()).forEach(value => {
      const previousComponentType = BookComponent.typesPerDivision()[
        value
      ].includes(this.data.componentType)

      const updatedComponentType = BookComponent.typesPerDivision()[
        value
      ].includes(componentType)

      needsUpdate = !(previousComponentType && updatedComponentType)
    })

    const bookComponent = await BookComponent.query()
      .patch({
        abstract: this.data.abstract,
        componentType: this.data.componentType,
        metadata: this.data.metadata,
        status: status === 'in-review' ? 'in-review' : this.data.status,
        title: this.data.title,
      })
      .findOne({ id: this.data.id })
      .returning('*')

    if (needsUpdate) {
      await this.updateDivision(bookComponent)
    }

    const bookComponentLatestVersion = await BookComponentVersion.query()
      .findOne({
        bookComponentId: bookComponent.bookComponentVersionId,
      })
      .orderBy('created', 'desc')

    await BookComponentVersion.query()
      .patch(omit(this.data, ['componentType', 'parentId', 'id']))
      .findOne({
        id: bookComponentLatestVersion.id,
      })
      .orderBy('created', 'desc')
      .returning('*')

    if (this.files.length > 0) {
      await BookComponentVersion.relatedQuery('files')
        .for(bookComponentLatestVersion)
        .insert(this.files)
    }

    return bookComponent
  }

  // eslint-disable-next-line class-methods-use-this
  async updateDivision(bc) {
    const divisions = await Division.query().where({
      bookId: bc.bookId,
    })

    let division = divisions.find(div =>
      BookComponent.typesPerDivision()[div.label].includes(bc.componentType),
    )

    if (!division) {
      division = divisions.find(div => div.label === 'body')
    }

    console.log(divisions, division, 'start')
    const divisionService = new DivisionService(division)
    await divisionService.addBookComponents([bc])
  }
}

module.exports = UpdateCommand
