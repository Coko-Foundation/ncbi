/* eslint-disable no-plusplus */
const { UserInputError } = require('apollo-server-express')

const pick = require('lodash/pick')
const omit = require('lodash/omit')

const {
  Book,
  TeamMember,
  // Collection,
  Organisation,
} = require('@pubsweet/models')

const { domainRequest } = require('../../../axiosService')

const notify = require('../../../notify')

class CreateCommand {
  // eslint-disable-next-line class-methods-use-this
  title() {
    return 'Domain Create Command'
  }

  constructor({ transaction, ...data }) {
    this.data = {
      ...data,
      clone_from: 'a1aaageneric',
    }

    this.transaction = transaction
  }

  async run() {
    const organisation = await Organisation.query().findOne({
      id: this.data.organisationId,
    })

    this.data.domain =
      this.data.domain || (await this.createDomain(organisation))

    const { status, data } = await domainRequest('domains/', 'POST', {
      publisher: organisation.abbreviation,
      ...pick(this.data, ['domain', 'title', 'clone_from']),
    })

    if (status === 201) {
      const book = await Book.create({
        ...omit(this.data, ['user', 'clone_from']),
        status: 'new-book',
        ownerId: this.data.user,
        domainId: `${data.body.id}`,
        transaction: this.transaction,
      })

      await Organisation.query()
        .patch({ bookCount: `${parseInt(organisation.bookCount, 10) + 1}` })
        .findOne({
          id: this.data.organisationId,
        })

      /* find Editor Team and assigning current user to the created Book */
      const teamEditor = book.teams.find(team => team.role === 'editor')

      if (this.data.user) {
        await TeamMember.query().insert({
          status: 'enabled',
          teamId: teamEditor.id,
          userId: this.data.user,
        })

        notify('bookCreated', {
          bookTitle: book.title,
          organisationId: book.organisationId,
          userId: this.data.user,
          alias: book.alias,
        })
      }

      return book
    }

    if (status === 400 || status === 404) {
      // eslint-disable-next-line no-console
      console.log(JSON.stringify(data.body))
      throw new UserInputError('Book invalid User Input', data.body)
    }

    if (status === 500) {
      // eslint-disable-next-line no-console
      console.log(JSON.stringify(data.body))
      throw new Error('Creating ncbi Book Request failed ', data.body)
    }

    return false
  }

  // eslint-disable-next-line class-methods-use-this
  async createDomain(organisation) {
    const abrv = organisation.abbreviation.substring(0, 5)

    const uniqueDomain = `${abrv.toLowerCase()} ${
      parseInt(organisation.bookCount, 10) + 1
    }`
      .replace(/ /g, '_')
      .replace(/\W/, '')
      .replace(/[&/\\#,+()$~%.'":*?<>{}]/g, '')

    return uniqueDomain
  }
}

module.exports = CreateCommand
