const path = require('node:path');
const HtmlWebpackPlugin = require('html-webpack-plugin');

module.exports = {
  entry: './playground/main.tsx',
  output: { path: path.resolve(__dirname, 'playground-dist'), filename: '[name].[contenthash].js', clean: true },
  resolve: { extensions: ['.tsx', '.ts', '.js'], extensionAlias: { '.js': ['.ts', '.tsx', '.js'] } },
  module: { rules: [
    { test: /\.tsx?$/, exclude: /node_modules/, use: { loader: 'ts-loader', options: { transpileOnly: true, compilerOptions: { noEmit: false } } } },
    { test: /\.css$/, use: ['style-loader', 'css-loader'] },
  ] },
  plugins: [new HtmlWebpackPlugin({ template: './playground/index.html' })],
  devServer: { host: '127.0.0.1', port: 3000, hot: true, historyApiFallback: true },
  optimization: { splitChunks: { chunks: 'all' } },
  performance: { hints: false },
};
