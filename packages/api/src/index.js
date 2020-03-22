/* eslint-disable import/no-dynamic-require */
/* eslint-disable global-require */
const fs = require('fs')
const path = require('path')

const Defs = []
const Rslvs = {}

const normalizedPath = path.join(__dirname)

fs.readdirSync(normalizedPath).forEach(folder => {
  try {
    console.log(`${normalizedPath}/${folder}/index.js`, '11111111111111111')
    const {
      typeDefs,
      resolvers,
    } = require(`${normalizedPath}/${folder}/index.js`)

    if (typeDefs) {
      Defs.push(typeDefs)
    }
    if (resolvers) {
      Object.assign(Rslvs, resolvers)
    }
  } catch (e) {
    console.log(e)
  }
})

module.exports = {
  resolvers: Rslvs,
  typeDefs: Defs.join(' '),
}
