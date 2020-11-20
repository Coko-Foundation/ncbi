const webpack = require('webpack')
const MiniCssExtractPlugin = require('mini-css-extract-plugin')
const CopyWebpackPlugin = require('copy-webpack-plugin')
const CompressionPlugin = require('compression-webpack-plugin')
const HtmlWebpackPlugin = require('html-webpack-plugin')

module.exports = (opts = {}) => {
  const plugins = []

  if (opts.hmr) {
    plugins.push(new webpack.HotModuleReplacementPlugin())
  }

  if (opts.html) {
    plugins.push(
      new HtmlWebpackPlugin({
        template: '../app/index.ejs', // Load a custom template
        title: 'ncbi',
      }),
    )
  }

  if (opts.extractText) {
    plugins.push(
      new MiniCssExtractPlugin({
        chunkFilename: 'static/css/[name].[contenthash:8].chunk.css',
        filename: 'static/css/[name].[contenthash:8].css',
      }),
    )
  }

  if (opts.noEmitOnErrors) {
    plugins.push(new webpack.NoEmitOnErrorsPlugin())
  }

  // The EnvironmentPlugin variable values are defaults that will be applied
  // if no corresponding value is found in process.env
  plugins.push(
    new webpack.EnvironmentPlugin({
      NODE_ENV: 'development',
      SERVER_PROTOCOL: 'http',
      SERVER_HOST: 'localhost',
      SERVER_PORT: '3000',
    }),
  )

  plugins.push(
    new CopyWebpackPlugin([{ from: '../public' }]),
    new webpack.optimize.AggressiveMergingPlugin(),
    new webpack.optimize.OccurrenceOrderPlugin(),
    new CompressionPlugin(),
  )

  return plugins
}
