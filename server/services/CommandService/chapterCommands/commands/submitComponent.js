const { BookComponent, BookComponentVersion } = require('@pubsweet/models')

class SubmitComponent {
  constructor(data) {
    this.id = data.id
  }

  // eslint-disable-next-line class-methods-use-this
  title() {
    return 'Chapter Submit Command'
  }

  async run() {
    const { bookComponentVersionId } = await BookComponent.query()
      .patch({ status: 'converting' })
      .findOne({ id: this.id })
      .returning('*')

    await BookComponentVersion.query().patch({ status: 'converting' }).findOne({
      bookComponentId: bookComponentVersionId,
      status: 'new-upload',
    })
  }
}

module.exports = SubmitComponent
