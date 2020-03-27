/* eslint-disable no-return-await */
// const config = require('config')
// const {
//   models: [{ model: Team }, { model: TeamMember }],
// } = require('@pubsweet/model-team')
const { model: User } = require('@pubsweet/model-user')

class UserService {
  constructor(data) {
    this.userModel = new User(data)
  }
}

module.exports = UserService
