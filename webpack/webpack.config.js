const path = require('path')
const fs = require('fs-extra')
const config = require('config')
const { pick } = require('lodash')
const rules = require('./common-rules')

const contentBase = path.resolve(__dirname, '..', '_build', 'assets')

// can't use node-config in webpack so save whitelisted client config into the build and alias it below
const clientConfig = pick(config, config.publicKeys)
fs.ensureDirSync(contentBase)
const clientConfigPath = path.join(contentBase, 'client-config.json')
fs.writeJsonSync(clientConfigPath, clientConfig, { spaces: 2 })

const plugins = require('./plugins')

module.exports = webpackEnv => {
  const isEnvDevelopment = webpackEnv === 'development'
  const isEnvProduction = webpackEnv === 'production'

  const serverUrl = `${config.get('pubsweet-server.host')}:${config.get(
    'pubsweet-server.port',
  )}`

  const devServerPort = process.env.WEBPACK_DEV_SERVER_PORT
  const devServerHost = process.env.WEBPACK_DEV_SERVER_HOST

  return {
    context: path.join(__dirname, '..', 'app'),
    devServer: {
      historyApiFallback: true,
      host: devServerHost,
      hot: true,
      port: devServerPort,
      disableHostCheck: true,
      proxy: {
        '/api': `http://${serverUrl}`,
        '/auth': `http://${serverUrl}`,
        '/graphql': `http://${serverUrl}`,
        '/subscriptions': {
          target: `ws://${serverUrl}`,
          ws: true,
        },
        '/uploads': `http://${serverUrl}`,
        '/downloadFileVersion': `http://${serverUrl}`,
        '/downloadTocXml': `http://${serverUrl}`,
      },
      publicPath: '/',
    },
    devtool: 'cheap-module-source-map',
    entry: {
      app: isEnvDevelopment ? ['react-hot-loader/patch', './app'] : ['./app'],
    },
    mode: webpackEnv,
    module: {
      rules,
    },
    name: 'client application',
    output: {
      chunkFilename: isEnvProduction
        ? 'js/[name].[hash:8].chunk.js'
        : isEnvDevelopment && 'js/[name].chunk.js',
      filename: isEnvProduction
        ? 'js/[name].[hash:8].js'
        : isEnvDevelopment && 'js/bundle.js',
      // TODO: remove this when upgrading to webpack 5
      futureEmitAssets: true,
      // There are also additional JS chunk files if you use code splitting.
      path: contentBase,
      publicPath: isEnvProduction ? '/assets/' : '/',
    },
    plugins: plugins({
      env: webpackEnv,
      extractText: isEnvProduction,
      hmr: isEnvDevelopment,
      html: true,
      noEmitOnErrors: true,
    }),
    resolve: {
      alias: {
        config: clientConfigPath,
        joi: 'joi-browser',
      },
      enforceExtension: false,
      extensions: ['.mjs', '.js', '.jsx', '.json', '.scss'],
    },
    target: 'web',
  }
}
