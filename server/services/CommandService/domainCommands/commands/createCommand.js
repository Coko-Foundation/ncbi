/* eslint-disable no-plusplus */
const { UserInputError } = require('apollo-server-express')

const pick = require('lodash/pick')
const omit = require('lodash/omit')

const {
  Book,
  TeamMember,
  Collection,
  Organisation,
} = require('@pubsweet/models')

const { domainRequest } = require('../../../axiosService')

const notify = require('../../../notify')

class CreateCommand {
  // eslint-disable-next-line class-methods-use-this
  title() {
    return 'Book Create Command'
  }

  constructor({ transaction, ...data }) {
    this.data = {
      ...data,
      clone_from: 'a1aaageneric',
    }

    this.transaction = transaction
  }

  async run() {
    const { teams, alias, id } = await Book.create({
      ...omit(this.data, ['user', 'clone_from']),
      status: 'new-book',
      ownerId: this.data.user,
      transaction: this.transaction,
    })

    const organisation = await Organisation.query(this.transaction).findOne({
      id: this.data.organisationId,
    })

    const { status, data } = await domainRequest('domains/', 'POST', {
      publisher: organisation.abbreviation,
      domain: `bcms${alias}`,
      ...pick(this.data, ['title', 'clone_from']),
    })

    if (status === 201) {
      const book = await Book.query(this.transaction)
        .patch({ domainId: `${data.body.id}`, domain: `bcms${alias}` })
        .findOne({ id })
        .returning('*')

      if (this.data.collectionId) {
        const currentCollection = await Collection.query(
          this.transaction,
        ).findOne({
          id: this.data.collectionId,
        })

        currentCollection.components.unshift(book.id)

        await Collection.query(this.transaction)
          .patch({
            components: currentCollection.components,
          })
          .where('id', this.data.collectionId)

        await book.updateCollectionStatus(this.transaction)
      }

      /* find Editor Team and assigning current user to the created Book */
      const teamEditor = teams.find(team => team.role === 'editor')

      if (this.data.user) {
        await TeamMember.query(this.transaction).insert({
          status: 'enabled',
          teamId: teamEditor.id,
          userId: this.data.user,
        })

        notify('bookCreated', {
          bookTitle: book.title,
          organisationId: book.organisationId,
          userId: this.data.user,
          alias,
        })
      }

      return { ...book, teams }
    }

    if (status === 400 || status === 404) {
      // eslint-disable-next-line no-console
      console.log(JSON.stringify(data.body))
      throw new UserInputError('Book invalid User Input', data.body)
    }

    if (status >= 500) {
      // eslint-disable-next-line no-console
      console.log(JSON.stringify(data.body))
      throw new Error('Creating ncbi Book Request failed ', data.body)
    }

    throw new Error('Could not create domain')
  }
}

module.exports = CreateCommand
