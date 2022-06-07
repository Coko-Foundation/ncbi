const { logger } = require('@coko/server')
const { Book, Collection, Team } = require('@pubsweet/models')
const pick = require('lodash/pick')
const cloneDeep = require('lodash/cloneDeep')

class NewVersion {
  constructor({ transaction, user, ...data }) {
    this.data = {
      ...data,
    }

    this.user = data.user
    this.transaction = data.transaction
  }

  // eslint-disable-next-line class-methods-use-this
  title() {
    return 'Book Version Create Command'
  }

  // eslint-disable-next-line class-methods-use-this
  async run() {
    // eslint-disable-next-line global-require
    const Domain = require('../domain')

    logger.info(`running: ${this.title()}`)

    const { bookId, workflow, fundedContentType } = this.data

    logger.info(`bookId: ${bookId}`)
    logger.info(`workflow: ${workflow}`)
    logger.info(`fundedContentType: ${fundedContentType}`)

    const bookCurrVer = await Book.query(this.transaction).findOne({
      id: bookId,
    })

    const newBookVersion = await this.getNewBookVersion()

    const bookNewVerData = {
      ...pick(bookCurrVer, [
        'title',
        'workflow',
        'fundedContentType',
        'organisationId',
        'collectionId',
        'metadata',
        'settings',
      ]),
      workflow,
      fundedContentType,
      status: 'new-version',
      parentId: bookCurrVer.parentId || bookCurrVer.id,
      version: newBookVersion,
    }

    const domain = new Domain({
      ...bookNewVerData,
      user: this.user,
      transaction: this.transaction,
    })

    const bookNewVer = await domain.executeCommand('create')

    await this.removeOldVersionFromCollection(bookCurrVer)
    await this.moveTeamsFromOldVersion(bookCurrVer, bookNewVer)

    return bookNewVer
  }

  async getNewBookVersion() {
    const FIRST_VERSION = '2'

    const { bookId } = this.data

    const [{ count: existingVersionsCount }] = await Book.query(
      this.transaction,
    )
      .where('parentId', bookId)
      .count()

    if (existingVersionsCount > 0) {
      return (parseInt(existingVersionsCount, 10) + 1).toString()
    }

    return FIRST_VERSION
  }

  // Remove the old book version from the collection it was part of.
  async removeOldVersionFromCollection(oldVersion) {
    if (oldVersion.collectionId) {
      const collection = await Collection.query(this.transaction).findOne({
        id: oldVersion.collectionId,
      })

      const newComponents = cloneDeep(collection.components) || []
      const oldVerIndex = newComponents.findIndex(x => x === oldVersion.id)
      newComponents.splice(oldVerIndex, 1)

      await Collection.query(this.transaction)
        .patch({
          components: newComponents,
        })
        .where('id', collection.id)
    }
  }

  // Move the teams associated with the old book to the latest book version.
  async moveTeamsFromOldVersion(oldVersion, newVersion) {
    const teamsMoved = await Team.query(this.transaction)
      .update({ objectId: newVersion.id, objectType: newVersion.type })
      .where({
        objectId: oldVersion.id,
        objectType: oldVersion.type,
      })

    logger.info(
      `Moved ${teamsMoved} teams from book ${oldVersion.id} to ${newVersion.id}`,
    )
  }
}

module.exports = NewVersion
