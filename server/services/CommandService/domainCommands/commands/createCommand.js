/* eslint-disable no-const-assign */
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

class CreateCommand {
  // eslint-disable-next-line class-methods-use-this
  title() {
    return 'Domain Create Command'
  }

  constructor(data) {
    this.data = {
      ...data,
      clone_from: 'a1aaageneric',
    }
  }

  async run() {
    console.log(this.data, 'create settings')

    const organisation = await Organisation.query().findOne({
      id: this.data.organisationId,
    })

    this.data.domain =
      this.data.domain || (await this.createDomainAbrreviaton(organisation))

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
  async createDomainAbrreviaton(organisation) {
    const abrv = organisation.abbreviation.substring(0, 5)
    const randomNumber = crypto.randomBytes(3).toString('hex')

    const uniqueDomain = `${abrv} ${randomNumber} ${this.data.title}`
      .replace(/ /g, '_')
      .replace(/\W/, '')

    const specialChars = '<>@!#$%^&*()+[]{}?:;|\'"\\,./~`-='

    for (const i = 0; i < specialChars.length; i++) {
      const regex = new RegExp(specialChars[i], 'g')

      uniqueDomain = uniqueDomain.replace(
        regex,
        `&#x${specialChars[i].charCodeAt().toString(16)}`,
      )
    }

    uniqueDomain = uniqueDomain.substr(0, 20).toLowerCase()

    const bookExists = await Book.query().findOne({ domain: uniqueDomain })

    if (bookExists) await this.createDomainAbrreviaton(organisation)

    return uniqueDomain
  }
}

module.exports = CreateCommand
