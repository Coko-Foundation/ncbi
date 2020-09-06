/* eslint-disable no-plusplus */
/* eslint-disable no-bitwise */
class Observable {
  constructor() {
    this.observers = []
  }

  subscribe(observer) {
    this.observers.push(observer)
  }

  unsubscribe(observer) {
    const index = this.observers.indexOf(observer)

    if (~index) {
      this.observers.splice(index, 1)
    }
  }

  notifyObservers(message) {
    for (let i = this.observers.length - 1; i >= 0; i--) {
      this.observers[i](message)
    }
  }
}

module.exports = Observable
