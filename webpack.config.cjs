const path = require('node:path');
const webpack = require('webpack');
const { peerDependencies } = require('./package.json');

// Share React and Ant Design with the host app, including subpath imports.
const isPeer = (request) => Object.keys(peerDependencies).some(
  (name) => request === name || request.startsWith(`${name}/`),
);

module.exports = ['esm', 'cjs'].map((format) => ({
  name: format,
  mode: 'production',
  entry: './src/index.ts',
  target: ['web', 'es2020'],
  devtool: 'source-map',
  output: {
    path: path.resolve(__dirname, 'dist'),
    filename: format === 'esm' ? 'index.js' : 'index.cjs',
    library: { type: format === 'esm' ? 'module' : 'commonjs2' },
  },
  experiments: { outputModule: format === 'esm' },
  externalsType: format === 'esm' ? 'module' : 'commonjs',
  externals: [({ request }, callback) => {
    callback(null, request && isPeer(request) ? request : undefined);
  }],
  resolve: {
    extensions: ['.tsx', '.ts', '.js'],
    extensionAlias: { '.js': ['.ts', '.tsx', '.js'] },
  },
  module: {
    rules: [{ test: /\.tsx?$/, exclude: /node_modules/, use: {
      loader: 'ts-loader',
      options: { transpileOnly: true, compilerOptions: { noEmit: false, declaration: false, declarationMap: false } },
    } }],
  },
  // Leave readable ES exports for downstream tree shaking.
  optimization: { minimize: false },
  plugins: [new webpack.BannerPlugin({ banner: "'use client';", raw: true })],
}));
