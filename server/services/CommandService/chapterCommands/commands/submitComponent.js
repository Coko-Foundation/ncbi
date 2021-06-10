const { BookComponent, BookComponentFile } = require('@pubsweet/models')

class SubmitComponent {
  constructor(data) {
    this.id = data.id
  }

  // eslint-disable-next-line class-methods-use-this
  title() {
    return 'Chapter Submit Command'
  }

  async run() {
    await BookComponent.query()
      .patch({ status: 'converting' })
      .findOne({ id: this.id })
      .returning('*')

    const filesConverted = await BookComponentFile.query()
      .select(['*'])
      .distinctOn('book_component_files.parent_id')
      .joinEager('file')
      .where({
        bookComponentId: this.id,
      })
      .whereNot({
        'book_component_files.category': 'converted',
      })
      .orderByRaw(
        '"book_component_files"."parent_id" , "book_component_files"."created" desc',
      )

    await BookComponentFile.query()
      .patch({ status: 'converting' })
      .whereIn(
        'id',
        filesConverted.map(f => f.id),
      )
  }
}

module.exports = SubmitComponent
