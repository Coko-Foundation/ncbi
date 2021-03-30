/* eslint-disable no-param-reassign */
const { UserInputError } = require('apollo-server-express')

const flatten = require('lodash/flatten')

const { Organisation, Team } = require('@pubsweet/models')

const { publisherRequest } = require('../../../axiosService')

class UpdateCommand {
  // eslint-disable-next-line class-methods-use-this
  title() {
    return 'Publisher Update Command'
  }

  constructor(data) {
    this.data = data
  }

  async run() {
    const updatedOrg = await Promise.all(
      // eslint-disable-next-line consistent-return
      this.data.map(async organisation => {
        const { publisherId, name } = await Organisation.query().findOne({
          id: organisation.id,
        })

        let status = 204
        let data = {}

        if (name !== organisation.name) {
          const publisher = await publisherRequest(
            `publishers/${publisherId}/`,
            'PATCH',
            {
              name: organisation.name,
            },
          )

          status = publisher.status
          data = publisher.data
        }

        if (status === 204) {
          const organization = await Organisation.query()
            .patch(organisation)
            .where('id', '=', organisation.id)
            .returning('*')

          if (organisation.teams) {
            await Promise.all(
              organisation.teams.map(async team => {
                const foundTeam = await Team.query().findOne({
                  objectId: organisation.id,
                  objectType: 'Organisation',
                  role: team.role,
                })

                await Team.query()
                  .upsertGraphAndFetch(
                    {
                      ...team,
                      id: foundTeam.id,
                    },
                    { eager: 'members.user.teams', unrelate: false },
                  )
                  .eager('members.user.teams')
              }),
            )
          }

          return organization
        }

        if (status === 400) {
          throw new UserInputError('Book invalid User Input', data.body)
        }

        if (status === 500) {
          throw new Error('Creating ncbi Book Request failed ', data.body)
        }
      }),
    )

    return flatten(updatedOrg)
  }
}

module.exports = UpdateCommand
