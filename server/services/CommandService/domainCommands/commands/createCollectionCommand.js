/* eslint-disable no-plusplus */
const { UserInputError } = require('apollo-server-express')

const pick = require('lodash/pick')
const omit = require('lodash/omit')

const { Collection, Organisation } = require('@pubsweet/models')

const { domainRequest } = require('../../../axiosService')

const notify = require('../../../notify')

class CreateCollectionCommand {
  // eslint-disable-next-line class-methods-use-this
  title() {
    return 'Collection Create Command'
  }

  constructor({ transaction, ...data }) {
    this.data = {
      ...data,
      clone_from: 'a1aaageneric',
    }

    this.transaction = transaction
  }

  async run() {
    const { alias, id, title, organisationId } = await Collection.query(
      this.transaction,
    )
      .insert({
        ...omit(this.data, ['user', 'clone_from']),
        ownerId: this.data.user,
      })
      .returning('*')

    const organisation = await Organisation.query(this.transaction).findOne({
      id: this.data.organisationId,
    })

    const { status, data } = await domainRequest('domains/', 'POST', {
      publisher: organisation.abbreviation,
      domain: `bcms${alias}collect`,
      ...pick(this.data, ['title', 'clone_from']),
    })

    if (status === 201) {
      const collection = await Collection.query(this.transaction)
        .patch({ domainId: `${data.body.id}`, domain: `bcms${alias}collect` })
        .findOne({ id })
        .returning('*')

      notify('collectionCreated', {
        collectionTitle: title,
        organisationId,
        userId: this.data.user,
      })

      return collection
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

module.exports = CreateCollectionCommand
