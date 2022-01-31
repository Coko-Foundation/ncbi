/* eslint-disable no-await-in-loop */
function sleep(time) {
  return new Promise(resolve => setTimeout(resolve, time))
}

class LockService {
  constructor() {
    this.lock = false
  }

  async check() {
    // eslint-disable-next-line no-async-promise-executor
    return new Promise(async resolve => {
      if (!this.lock) {
        this.lock = true
        return resolve(true)
      }

      // eslint-disable-next-line no-unused-vars
      let i = 0

      while (this.lock === true) {
        await sleep(5000)
        // eslint-disable-next-line no-plusplus
        i++
      }

      // Usage!

      return resolve(true)
    })
  }

  unlock() {
    this.lock = false
  }
}

module.exports = {
  LockService: new LockService(),
  modelName: 'LockService',
}
