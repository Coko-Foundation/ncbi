/*eslint-disable */
const normalizedPath = require('path').join(__dirname)

require('fs')
  .readdirSync(normalizedPath)
  .forEach(async file => {
    if (file === 'index.js') return
    if (file.endsWith('.js')) {
      const seed = require(`./${file}`)
      await seed()
    }
  })
