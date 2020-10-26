module.exports = {
  parser: 'babel-eslint',
  env: {
    es6: true,
    browser: true,
  },
  extends: 'pubsweet',
  rules: {
    'sort-keys': 0,
    'import/no-extraneous-dependencies': [
      'error',
      {
        devDependencies: [
          '.cz-config.js',
          '.storybook/*',
          'cypress/**',
          'stories/**',
          'webpack/**',
          'server/**/test/*',
        ],
      },
    ],
  },
}
