const createAdmin = require('../createAdmin')

const {
    ADMIN_USERNAME: username,
    ADMIN_PASSWORD: password,
    ADMIN_EMAIL: email,
} = process.env

const seed = async () => {
    createAdmin({ username, password, email, admin: true })
}

module.exports = seed