/* eslint-disable no-param-reassign */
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

    const bookComponents = data.map(bc => {
      bc.channels = channels.find(
        ch =>
          ch.bookComponentVersionId === bc.bookComponentVersionId &&
          ch.topic === 'feedback-channel',
      )
      return bc
    })

    await Promise.all(
      bookComponents.map(async bc => {
        const savedMessage = await new Message({
          channelId: bc.channels.id,
          content: bc.status === 'published' ? 'Published' : 'Ready to publish',
          files: [],
          type: 'bot',
          userId: user,
        }).save()

        const message = await Message.query()
          .findById(savedMessage.id)
          .eager('user')

        pubsub.publish(`${MESSAGE_CREATED}.${bc.channels.id}`, message.id)

        return savedMessage
      }),
    )
  }
}

module.exports = CreateBotComment
