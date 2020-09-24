class NcbiNotification {
  constructor() {
    this.errors = {
      notices: [],
      warnings: [],
    }

    this.data = []
  }

  parseMessage(data) {
    console.log('------------------------------')
    this.data = data
    console.log(data)
    console.log('------------------------------')
  }
}

module.exports = NcbiNotification
