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
  const devServerPort = process.env.DEV_SERVER_PORT
  const serverPort = config['pubsweet-server'].port || 3000
  const serverHost = process.env.DEV_SERVER_HOST

  return {
    context: path.join(__dirname, '..', 'app'),
    devServer: {
      contentBase: path.join(contentBase, 'public'),
      historyApiFallback: true,
      hot: true,
      port: devServerPort,
      host: serverHost,
      proxy: {
        '/graphql': `http://${serverHost}:${serverPort}`,
        '/subscriptions': {
          target: `ws://${serverHost}:${serverPort}`,
          ws: true,
        },
        '/uploads': `http://${serverHost}:${serverPort}`,
      },
      publicPath: '/',
    },
    devtool: 'cheap-module-source-map',
    entry: {
      app: isEnvDevelopment ? ['react-hot-loader/patch', './app'] : ['./app'],
    },
    mode: webpackEnv,
    name: 'client application',
    target: 'web',
    output: {
      path: contentBase,
      publicPath: '/assets/',
      filename: isEnvProduction
        ? 'js/[name].[hash:8].js'
        : isEnvDevelopment && 'js/bundle.js',
      // TODO: remove this when upgrading to webpack 5
      futureEmitAssets: true,
      // There are also additional JS chunk files if you use code splitting.
      chunkFilename: isEnvProduction
        ? 'js/[name].[hash:8].chunk.js'
        : isEnvDevelopment && 'js/[name].chunk.js',
    },
    module: {
      rules,
    },
    resolve: {
      alias: {
        joi: 'joi-browser',
        config: clientConfigPath,
      },
      extensions: ['.js', '.jsx', '.json', '.scss'],
      enforceExtension: false,
    },
    plugins: plugins({
      hmr: isEnvDevelopment,
      html: true,
      noEmitOnErrors: true,
      extractText: isEnvProduction,
      env: webpackEnv,
    }),
  }
}
