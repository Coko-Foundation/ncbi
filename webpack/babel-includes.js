const path = require('path')

const UILocation = path.join(__dirname, '..', 'ui')

module.exports = [
  // include app folder
  UILocation,
  path.join(__dirname, '..', 'app'),
  /xpub-[^/]+\/src/,
  /pubsweet-[^/\\]+\/(?!node_modules)/,
  /@pubsweet\/[^/\\]+\/(?!node_modules)/,
]
