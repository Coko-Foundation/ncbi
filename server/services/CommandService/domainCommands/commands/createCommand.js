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

class CreateCommand {
  // eslint-disable-next-line class-methods-use-this
  title() {
    return 'Domain Create Command'
  }

  constructor(data) {
    this.data = {
      ...data,
      clone_from: 'hcupsb',
      // collections: data.collections ? data.collections : [],
    }

    this.createDomainAbrreviaton()
  }

  async run() {
    const organisation = await Organisation.query().findOne({
      id: this.data.organisationId,
    })

    const { status, data } = await domainRequest('domains/', 'POST', {
      publisher: organisation.abbreviation,
      ...pick(this.data, ['domain', 'title', 'clone_from']),
    })

    if (status === 201) {
      const book = await Book.create({
        ...omit(this.data, ['user', 'clone_from']),
        domainId: `${data.body.id}`,
      })

      /* find Editor Team and assigning current user to the created Book */
      const teamEditor = book.teams.find(team => team.role === 'editor')

      await TeamMember.query().insert({
        status: 'enabled',
        teamId: teamEditor.id,
        userId: this.data.user,
      })

      return book
    }

    if (status === 400 || status === 404) {
      throw new UserInputError('Book invalid User Input', data.body)
    }

    if (status === 500) {
      throw new Error('Creating ncbi Book Request failed ', data.body)
    }

    return false
  }

  // eslint-disable-next-line class-methods-use-this
  createDomainAbrreviaton() {
    const underscoredTitle = this.data.title.replace(/ /g, '_')

    this.data.domain = underscoredTitle.replace(/\W/, '')
  }
}

module.exports = CreateCommand
