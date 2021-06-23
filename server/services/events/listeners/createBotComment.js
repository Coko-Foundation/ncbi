/* eslint-disable no-param-reassign */
/* eslint-disable no-return-await */
/* eslint-disable class-methods-use-this */

const { Channel, Message } = require('@pubsweet/models')

const { pubsubManager } = require('pubsweet-server')

const { getPubsub } = pubsubManager

const MESSAGE_CREATED = 'MESSAGE_CREATED'

const getContentFromStatus = bookComponentVersion => {
  const status = {
    'pre-published': 'Ready to publish',
    preview: `${bookComponentVersion.metadata.filename} (V${bookComponentVersion.versionName}) preview generated`,
    published: 'Published',
  }

  return status[bookComponentVersion.status]
}

class CreateBotComment {
  async handle({ user, data }) {
    const pubsub = await getPubsub()

    if (data.every(d => d === false)) return false

    data = data
      .filter(d => !!d)
      .map(bc => {
        bc.bookComponentVersionId =
          bc.bookComponentVersionId || bc.bookComponentId

        return bc
      })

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
          content: getContentFromStatus(bc),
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

    return true
  }
}

module.exports = CreateBotComment
