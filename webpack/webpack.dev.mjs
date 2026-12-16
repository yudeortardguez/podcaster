// @ts-check
/** @import { Configuration as DevServerConfiguration } from 'webpack-dev-server' */
import { merge } from 'webpack-merge';

import { createCommonConfig, cssLoader } from './webpack.common.mjs';

/**
 * Dev server: falls back to index.html so client-side routes survive a reload.
 *
 * @type {DevServerConfiguration}
 */
const devServer = {
  port: 3000,
  historyApiFallback: true,
  hot: true,
  client: { overlay: { errors: true, warnings: false } },
};

/**
 * Development build: assets are served unminified and readable (no eval), with source maps.
 *
 * @type {import('webpack').Configuration & { devServer: DevServerConfiguration }}
 */
const config = {
  ...merge(createCommonConfig({ production: false }), {
    mode: 'development',
    devtool: 'cheap-module-source-map',
    output: { filename: '[name].js', chunkFilename: '[name].chunk.js' },
    module: {
      rules: [{ test: /\.css$/, use: ['style-loader', cssLoader({ production: false })] }],
    },
    optimization: { minimize: false },
  }),
  devServer,
};

export default config;
