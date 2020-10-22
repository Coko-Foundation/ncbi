const path = require('path')

module.exports = async ({ config }) => {
  if (config.name !== 'manager') {
    const jsLoader = config.module.rules.find(
      rule => rule.use[0].loader === 'babel-loader',
    )

    const UILocation = path.join(__dirname, '..')

    const pubsweetUILocation = path.join(
      __dirname,
      '..',
      '..',
      '..',
      'node_modules',
      '@pubsweet',
      'ui',
    )

    jsLoader.include = [UILocation, pubsweetUILocation]
    jsLoader.exclude = []

    config.module.rules.push({
      enforce: 'pre',
      loader: require.resolve('@storybook/source-loader'),
      options: {
        injectParameters: true,
        inspectDependencies: false,
        inspectLocalDependencies: false,
      },
      test: /\.(stories|story)\.[tj]s?$/,
    })
  }

  return config
}
