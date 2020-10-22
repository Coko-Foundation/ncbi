/* eslint-disable consistent-return */
/* eslint-disable no-return-await */
/* eslint-disable no-console */
/* eslint-disable no-await-in-loop */
/* eslint-disable no-restricted-syntax */
const InputMessage = require('../ncbiConnectionManager/inputMessage')

class BookComponentConversion extends InputMessage {
  async handleMessage() {
    for (const val of this.notifications) {
      console.log(val, 'notification')
    }
  }
}

module.exports = BookComponentConversion
