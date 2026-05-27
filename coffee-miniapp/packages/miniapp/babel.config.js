module.exports = {
  presets: [
    ['@babel/preset-env', { modules: false }],
    ['@babel/preset-typescript', { allExtensions: true, isTSX: true }],
    ['@babel/preset-react', { runtime: 'automatic' }],
  ],
  plugins: [
    ['@babel/plugin-proposal-decorators', { legacy: true }],
    ['@babel/plugin-proposal-class-properties', { loose: true }],
    ['@babel/plugin-transform-runtime', { regenerator: true, helpers: true }],
  ],
};
