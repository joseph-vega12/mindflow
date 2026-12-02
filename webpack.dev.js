const path = require('path');
const webpack = require('webpack'),
  { merge } = require('webpack-merge'),
  commonConfig = require('./webpack.common.js');
const Dotenv = require('dotenv-webpack');

module.exports = merge(commonConfig, {
  devtool: 'source-map',
  mode: 'development',
  performance: {
    hints: false
  },
  devServer: {
    static: path.resolve(__dirname, 'dist'),
    liveReload: true,
    open: true,
    port: 3000,
    historyApiFallback: true,
    client: {
      overlay: {
        errors: true,
        warnings: false,
        // Ignore runtime overlays locally (cross-origin "Script error." from third-party scripts).
        runtimeErrors: false
      }
    }
  },
  plugins: [
    new webpack.DefinePlugin({
      'process.env': JSON.stringify(process.env),
      'process.env.name': JSON.stringify('development'),
      NODE_ENV: 'development'
    })
  ]
});
