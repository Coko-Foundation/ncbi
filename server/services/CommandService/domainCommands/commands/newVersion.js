const { logger } = require('@coko/server')
const { Book, Collection, Team } = require('@pubsweet/models')
const pick = require('lodash/pick')
const cloneDeep = require('lodash/cloneDeep')
const { getNewAlias } = require('../../../../_helpers')

class NewVersion {
  constructor({ transaction, user, ...data }) {
    this.data = {
      ...data,
    }

    this.user = user
    this.transaction = data.transaction
  }

  // eslint-disable-next-line class-methods-use-this
  title() {
    return 'Book Version Create Command'
  }

  // eslint-disable-next-line class-methods-use-this
  async run() {
    const { bookId, workflow, fundedContentType, version } = this.data

    const bookCurrVer = await Book.query(this.transaction).findOne({
      id: bookId,
    })

    const bookNewVerData = {
      ...pick(bookCurrVer, [
        'title',
        'workflow',
        'fundedContentType',
        'organisationId',
        'collectionId',
        'metadata',
        'settings',
        'alias',
      ]),
      version,
      workflow,
      fundedContentType,
      status: 'new-version',
      parentId: bookCurrVer.parentId || bookCurrVer.id,
    }

    const bookNewVer = await Book.create({
      ...bookNewVerData,
      status: 'new-version',
      ownerId: this.user,
      transaction: this.transaction,
      alias: await getNewAlias({ from: bookNewVerData.alias }),
    })

    await this.removeOldVersionFromCollection(bookCurrVer)
    await this.moveTeamsFromOldVersion(bookCurrVer, bookNewVer)

    await this.removeOldVersionFromCollection(bookCurrVer)
    await this.moveTeamsFromOldVersion(bookCurrVer, bookNewVer)

    return bookNewVer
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

  async validate() {
    const {
      bookId,
      fundedContentType: requestedVerName,
      version: requestedVerNumber,
    } = this.data

    const book = await Book.query(this.transaction).findOne({
      id: bookId,
    })

    const requestedVersionExists = await book.getVersion(
      requestedVerName,
      requestedVerNumber,
    )

    if (requestedVersionExists) {
      logger.info(
        `A book with the requested version already exist: ${requestedVersionExists.id}`,
      )

      return false
    }

    return true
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

  async validate() {
    const {
      bookId,
      fundedContentType: requestedVerName,
      version: requestedVerNumber,
    } = this.data

    const book = await Book.query(this.transaction).findOne({
      id: bookId,
    })

    const requestedVersionExists = await book.getVersion(
      requestedVerName,
      requestedVerNumber,
    )

    if (requestedVersionExists) {
      logger.info(
        `A book with the requested version already exist: ${requestedVersionExists.id}`,
      )

      return false
    }

    return true
  }
}

module.exports = NewVersion
