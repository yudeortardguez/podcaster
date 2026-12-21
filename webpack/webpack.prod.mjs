// @ts-check
import CssMinimizerPlugin from 'css-minimizer-webpack-plugin';
import MiniCssExtractPlugin from 'mini-css-extract-plugin';
import { merge } from 'webpack-merge';

import { createCommonConfig, cssLoader } from './webpack.common.mjs';

/**
 * Production build: assets are concatenated, minified and fingerprinted
 * with a content hash so they can be cached forever.
 *
 * @type {import('webpack').Configuration}
 */
const config = merge(createCommonConfig({ production: true }), {
  mode: 'production',
  devtool: 'source-map',
  output: {
    filename: '[name].[contenthash:8].js',
    chunkFilename: '[name].[contenthash:8].chunk.js',
  },
  module: {
    rules: [
      { test: /\.css$/, use: [MiniCssExtractPlugin.loader, cssLoader({ production: true })] },
    ],
  },
  plugins: [
    new MiniCssExtractPlugin({
      filename: '[name].[contenthash:8].css',
      chunkFilename: '[name].[contenthash:8].chunk.css',
    }),
  ],
  // Size budget: the build fails if the code loaded on start-up grows past these limits.
  performance: {
    hints: 'error',
    maxEntrypointSize: 350 * 1024,
    maxAssetSize: 330 * 1024,
    assetFilter: (file) => /\.(js|css)$/.test(file),
  },
  optimization: {
    minimize: true,
    minimizer: ['...', new CssMinimizerPlugin()],
    runtimeChunk: 'single',
    splitChunks: {
      chunks: 'all',
      cacheGroups: {
        // Only the libraries needed on start-up; the rest stay with the view that uses them.
        vendors: {
          test: /[\\/]node_modules[\\/]/,
          name: 'vendors',
          chunks: 'initial',
          priority: -10,
        },
      },
    },
  },
});

export default config;
