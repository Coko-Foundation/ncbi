/* eslint-disable no-plusplus */
/* eslint-disable no-cond-assign */
const {
  models: [{ model: Channel }],
} = require('ncbi-data-model/src/channel')

class ParseMessage {
  constructor(message) {
    this.message = message
    this.parseUsers()
  }

  async getData() {
    const { bookComponentVersionId } = await Channel.query().findById(
      this.message.channelId,
    )
    return {
      bookComponentVersionId,
      currentUser: this.message.userId,
      id: this.message.id,
      type: this.message.type,
      users: this.users,
    }
  }

  async parseUsers() {
    // Get Users
    const re = /(?:^|[ ])@([a-zA-Z]+)/gm
    let m
    while ((this.users = re.exec(this.message.content)) != null) {
      if (m.index === re.lastIndex) {
        re.lastIndex++
      }
    }
  }
}

module.exports = ParseMessage
