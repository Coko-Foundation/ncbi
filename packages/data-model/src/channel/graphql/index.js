const Channel = require('../channel')

const resolvers = {
  Query: {
    bookComponentChannel: async (_, { bookComponentId }, context) => {
      const bookComponent = context.connectors.BookComponent.fetchOne(
        bookComponentId,
      )
      return Channel.find(bookComponent.channelId)
    },
    teamByName: async (_, { name }, context) => {
      const Team = context.connectors.Team.model
      return Team.query()
        .where({ name })
        .eager('[channels, members]')
        .first()
    },
    channelsByTeamName: async (_, { teamName }, context) =>
      Channel.query()
        .joinRelation('team')
        .where({ 'team.name': teamName }),
    channels: async () => Channel.query().where({ teamId: null }),
  },
}

const typeDefs = `
  type Channel {
    id: String
    bookComponent: BookComponent
    topic: String
    type: String
    team: Team
  }

  extend type Team {
    channels: [Channel]
  }

  extend type Query {
    teamByName(name: String!): Team
    channelsByTeamName(teamName: String!): [Channel]
    channels: [Channel]
    bookComponentChannel: Channel
  }
`

module.exports = { typeDefs, resolvers }
