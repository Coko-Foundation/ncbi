/* eslint-disable import/no-dynamic-require */
/* eslint-disable global-require */
const merge = require('lodash/merge')
const fs = require('fs')
const path = require('path')

const Defs = []
let Rslvs = {}

const normalizedPath = path.join(__dirname)

fs.readdirSync(normalizedPath)
  .filter(file => fs.statSync(path.join(normalizedPath, file)).isDirectory())
  .forEach(folder => {
    try {
      if (fs.existsSync(`${normalizedPath}/${folder}/index.js`)) {
        const {
          typeDefs,
          resolvers,
        } = require(`${normalizedPath}/${folder}/index.js`)

        if (typeDefs) {
          console.log(folder, 1111111111111111111)
          Defs.push(typeDefs)
        }
        if (resolvers) {
          Rslvs = merge({}, Rslvs, resolvers)
        }
      }
      // eslint-disable-next-line no-empty
    } catch (e) {
      console.log(e)
    }
  })

module.exports = {
  resolvers: Rslvs,
  typeDefs: Defs.join(' '),
}

// const user = require('./user')
// const organisation = require('./organisation')
// const common = require('./common')

// module.exports = {
//   resolvers: merge(
//     {},
//     common.resolvers,
//     user.resolvers,
//     organisation.resolvers,
//   ),
//   typeDefs: [user.typeDefs, organisation.typeDefs, common.typeDefs].join(' '),
// }
