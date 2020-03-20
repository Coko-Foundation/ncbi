const fs = require('fs').promises
const Defs = []
const Rslvs = {}

var normalizedPath = require('path').join(__dirname)
require('fs')
  .readdirSync(normalizedPath)
  .forEach(folder => {
    try {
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
    } catch (e) {}
  })

module.exports = {
  resolvers: Rslvs,
  typeDefs: Defs.join(' '),
}
