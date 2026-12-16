// @ts-check
import { merge } from 'webpack-merge';

import { createCommonConfig, cssLoader } from './webpack.common.mjs';

/**
 * Development build: assets are served unminified and readable (no eval), with source maps
 * and a dev server that falls back to index.html for client-side routes.
 *
 * @type {import('webpack').Configuration & { devServer: import('webpack-dev-server').Configuration }}
 */
const config = merge(createCommonConfig({ production: false }), {
  mode: 'development',
  devtool: 'cheap-module-source-map',
  output: { filename: '[name].js', chunkFilename: '[name].chunk.js' },
  module: {
    rules: [{ test: /\.css$/, use: ['style-loader', cssLoader({ production: false })] }],
  },
  optimization: { minimize: false },
  devServer: {
    port: 3000,
    historyApiFallback: true,
    hot: true,
    client: { overlay: { errors: true, warnings: false } },
  },
});

export default config;
