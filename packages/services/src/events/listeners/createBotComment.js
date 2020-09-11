/* eslint-disable no-return-await */
/* eslint-disable class-methods-use-this */
const {
  models: [{ model: Channel }],
} = require('ncbi-data-model/src/channel')

const { model: Message } = require('ncbi-data-model/src/message')

const { pubsubManager } = require('pubsweet-server')

const { getPubsub } = pubsubManager

const MESSAGE_CREATED = 'MESSAGE_CREATED'

class CreateBotComment {
  async handle({ user, data }) {
    const pubsub = await getPubsub()

    const channels = await Channel.query().whereIn(
      'bookComponentVersionId',
      data.map(bc => bc.bookComponentVersionId),
    )

    await Promise.all(
      channels.map(async channel => {
        const savedMessage = await new Message({
          channelId: channel.id,
          content: 'bookComponent is ready for publish',
          files: [],
          type: 'bot',
          userId: user,
        }).save()

        const message = await Message.query()
          .findById(savedMessage.id)
          .eager('user')

        pubsub.publish(`${MESSAGE_CREATED}.${channel.id}`, message.id)

        return savedMessage
      }),
    )
  }
}

module.exports = CreateBotComment
