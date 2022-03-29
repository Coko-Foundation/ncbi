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
  const isEnvTest = webpackEnv === 'test'
  const isEnvProduction = webpackEnv === 'production'
  const webPackMode = isEnvTest ? 'production' : webpackEnv

  const serverProtocol = process.env.SERVER_PROTOCOL
  const serverHost = process.env.SERVER_HOST
  const serverPort = process.env.SERVER_PORT
  const serverUrl = `${serverHost}${serverPort ? `:${serverPort}` : ''}`
  const serverUrlWithProtocol = `${serverProtocol}://${serverUrl}`

  const devServerHost = process.env.CLIENT_HOST
  const devServerPort = process.env.CLIENT_PORT

  return {
    context: path.join(__dirname, '..', 'app'),
    devServer: {
      historyApiFallback: true,
      host: devServerHost,
      hot: true,
      port: devServerPort,
      disableHostCheck: true,
      proxy: {
        '/api': serverUrlWithProtocol,
        '/auth': serverUrlWithProtocol,
        '/graphql': serverUrlWithProtocol,
        '/subscriptions': {
          target: `ws://${serverUrl}`,
          ws: true,
        },
        '/downloadFileVersion': serverUrlWithProtocol,
        '/downloadFileVersionsAsZip': serverUrlWithProtocol,
        '/downloadTocXml': serverUrlWithProtocol,
        '/downloadCollectionXml': serverUrlWithProtocol,
      },
      publicPath: '/',
    },
    devtool: 'cheap-module-source-map',
    entry: {
      app: isEnvDevelopment ? ['react-hot-loader/patch', './app'] : ['./app'],
    },
    mode: webPackMode,
    module: {
      rules,
    },
    name: 'client application',
    output: {
      chunkFilename:
        isEnvProduction || isEnvTest
          ? 'js/[name].[hash:8].chunk.js'
          : isEnvDevelopment && 'js/[name].chunk.js',
      filename:
        isEnvProduction || isEnvTest
          ? 'js/[name].[hash:8].js'
          : isEnvDevelopment && 'js/bundle.js',
      // TODO: remove this when upgrading to webpack 5
      futureEmitAssets: true,
      // There are also additional JS chunk files if you use code splitting.
      path: contentBase,
      publicPath: isEnvProduction || isEnvTest ? '/assets/' : '/',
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
