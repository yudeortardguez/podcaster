// @ts-check
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import ForkTsCheckerWebpackPlugin from 'fork-ts-checker-webpack-plugin';
import HtmlWebpackPlugin from 'html-webpack-plugin';

export const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

/**
 * Shared css-loader options. CSS Modules are enabled only for `*.module.css`
 * files; global stylesheets (tokens, reset) stay global.
 *
 * @param {{ production: boolean }} options
 */
export function cssLoader({ production }) {
  return {
    loader: 'css-loader',
    options: {
      modules: {
        auto: true,
        namedExport: false,
        exportLocalsConvention: 'as-is',
        localIdentName: production ? '[hash:base64:6]' : '[name]__[local]--[hash:base64:4]',
      },
    },
  };
}

/**
 * Configuration shared by the development and production builds.
 *
 * @param {{ production: boolean }} options
 * @returns {import('webpack').Configuration}
 */
export function createCommonConfig({ production }) {
  return {
    entry: { main: path.join(rootDir, 'src/main.tsx') },
    output: {
      path: path.join(rootDir, 'dist'),
      publicPath: '/',
      clean: true,
    },
    resolve: {
      extensions: ['.tsx', '.ts', '.js'],
      alias: { '@': path.join(rootDir, 'src') },
    },
    module: {
      rules: [
        {
          test: /\.tsx?$/,
          exclude: /node_modules/,
          use: {
            loader: 'swc-loader',
            options: {
              jsc: {
                target: 'es2020',
                parser: { syntax: 'typescript', tsx: true },
                transform: {
                  react: { runtime: 'automatic', development: !production },
                },
              },
            },
          },
        },
      ],
    },
    plugins: [
      new HtmlWebpackPlugin({
        template: path.join(rootDir, 'public/index.html'),
        favicon: path.join(rootDir, 'public/favicon.svg'),
      }),
      new ForkTsCheckerWebpackPlugin({
        typescript: { configFile: path.join(rootDir, 'tsconfig.json') },
      }),
    ],
  };
}
