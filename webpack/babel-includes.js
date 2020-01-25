const path = require('path')

const UILocation = path.join(__dirname, '..', 'ui')

const pubsweetUILocation = path.join(
  __dirname,
  '..',
  'node_modules',
  '@pubsweet',
  'ui',
)
module.exports = [
  // include app folder
  UILocation,
  pubsweetUILocation,
  path.join(__dirname, '..', 'app'),
  // include pubsweet packages which are published untranspiled
  /xpub-[^/]+\/src/,
  /pubsweet-[^/\\]+\/(?!node_modules)/,
  /@pubsweet\/[^/\\]+\/(?!node_modules)/,
  // include other packages when this repo is mounted in a workspace
  // /packages\/[^/\\]+\/(?!node_modules)/,
]
